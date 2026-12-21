import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  pickNewestStorefrontConfig,
  type StorefrontConfig,
  type StorefrontConfigCandidate,
} from "@/lib/core-catalog";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

const DISK_CONFIG_PATH = path.join(
  process.cwd(),
  ".knitx-storefront-config.json"
);

const globalForSettings = globalThis as typeof globalThis & {
  __knitxMemoryConfig?: StorefrontConfig | null;
};

function getMemoryConfig(): StorefrontConfig | null {
  return globalForSettings.__knitxMemoryConfig ?? null;
}

function setMemoryConfig(config: StorefrontConfig): void {
  globalForSettings.__knitxMemoryConfig = config;
}

interface SiteSettingsDoc {
  _id: string;
  brandName?: string;
  announcementTicker?: string;
  customizerConfig?: string;
}

function isAuthorizedAdmin(request: Request): boolean {
  const provided = (request.headers.get("x-knitx-admin-code") ?? "")
    .trim()
    .toUpperCase();
  const expected = (process.env.ADMIN_PASSCODE || "KNITX-ADMIN")
    .trim()
    .toUpperCase();
  return provided.length > 0 && provided === expected;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function readDiskConfig(): Promise<StorefrontConfig | null> {
  try {
    const raw = await fs.readFile(DISK_CONFIG_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed)) {
      return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
    }
  } catch {
    // Disk config may not exist yet or may be unreadable
  }
  return null;
}

async function writeDiskConfig(config: StorefrontConfig): Promise<boolean> {
  const tempPath = `${DISK_CONFIG_PATH}.tmp-${process.pid}-${Date.now()}`;
  try {
    await fs.writeFile(tempPath, JSON.stringify(config, null, 2), "utf8");
    await fs.rename(tempPath, DISK_CONFIG_PATH);
    return true;
  } catch {
    try {
      await fs.unlink(tempPath);
    } catch {
      // Ignore cleanup error
    }
    return false;
  }
}

const STUDIO_READ_TIMEOUT_MS = 1800;

async function readStudioConfig(): Promise<StorefrontConfig | null> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const readClient = (hasSanityWriteToken ? writeClient : client).withConfig({
      perspective: "published",
      useCdn: false,
      maxRetries: 0,
    });
    const fetchPromise = readClient
      .fetch<SiteSettingsDoc | null>(
        `*[_type == "siteSettings" && !(_id in path("drafts.**"))] | order(_id == "siteSettings" desc, _updatedAt desc)[0]{
          _id,
          brandName,
          announcementTicker,
          customizerConfig
        }`,
        {},
        { cache: "no-store", signal: controller.signal }
      )
      .catch(() => null);

    const timeoutPromise = new Promise<null>((resolve) => {
      timer = setTimeout(() => {
        controller.abort();
        resolve(null);
      }, STUDIO_READ_TIMEOUT_MS);
    });

    const settingsDoc = await Promise.race([fetchPromise, timeoutPromise]);

    if (settingsDoc?.customizerConfig) {
      const parsed: unknown = JSON.parse(settingsDoc.customizerConfig);
      if (isRecord(parsed)) {
        const merged = mergeStorefrontConfigV2(
          parsed,
          DEFAULT_STOREFRONT_CONFIG
        );
        return {
          ...merged,
          brandName:
            settingsDoc.brandName && settingsDoc.brandName.trim().length > 0
              ? settingsDoc.brandName.trim()
              : merged.brandName,
          announcementText:
            settingsDoc.announcementTicker &&
            settingsDoc.announcementTicker.trim().length > 0
              ? settingsDoc.announcementTicker
              : merged.announcementText,
        };
      }
    }
  } catch {
    // Sanity unreachable or malformed customizerConfig JSON
  } finally {
    if (timer) {
      clearTimeout(timer);
    }
  }
  return null;
}

export async function GET() {
  const [studioConfig, diskConfig] = await Promise.all([
    readStudioConfig(),
    readDiskConfig(),
  ]);
  const memConfig = getMemoryConfig();

  const studioCandidate: StorefrontConfigCandidate<StorefrontConfig> | null =
    studioConfig ? { config: studioConfig, source: "studio" } : null;
  const diskCandidate: StorefrontConfigCandidate<StorefrontConfig> | null =
    diskConfig ? { config: diskConfig, source: "disk" } : null;
  const memoryCandidate: StorefrontConfigCandidate<StorefrontConfig> | null =
    memConfig ? { config: memConfig, source: "memory" } : null;

  const chosen = pickNewestStorefrontConfig(
    studioCandidate,
    diskCandidate,
    memoryCandidate,
    { config: DEFAULT_STOREFRONT_CONFIG, source: "default" }
  );

  if (chosen.source !== "default") {
    setMemoryConfig(chosen.config);
  }

  return NextResponse.json(
    {
      ok: true,
      config: chosen.config,
      source: chosen.source,
    },
    { headers: NO_STORE_HEADERS }
  );
}

export async function POST(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passcode." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body: unknown = await request.json();
    const isReset = isRecord(body) && body.reset === true;
    const rawConfig = isRecord(body) && "config" in body ? body.config : body;

    if (!isReset && !isRecord(rawConfig)) {
      return NextResponse.json(
        { ok: false, error: "A valid config object is required." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const [diskPrev] = await Promise.all([readDiskConfig()]);
    const memPrev = getMemoryConfig();

    const baseConfig = isReset
      ? DEFAULT_STOREFRONT_CONFIG
      : mergeStorefrontConfigV2(rawConfig, DEFAULT_STOREFRONT_CONFIG);

    const prevMaxTs = Math.max(
      0,
      memPrev?.configUpdatedAt ?? 0,
      diskPrev?.configUpdatedAt ?? 0,
      baseConfig.configUpdatedAt ?? 0
    );
    const monotonicUpdatedAt = Math.max(Date.now(), prevMaxTs + 1);

    const stamped: StorefrontConfig = {
      ...baseConfig,
      configUpdatedAt: monotonicUpdatedAt,
    };

    setMemoryConfig(stamped);
    const persistedToDisk = await writeDiskConfig(stamped);

    let persistedToStudio = false;
    let studioError: string | undefined;

    if (hasSanityWriteToken) {
      try {
        const serialized = JSON.stringify(stamped);
        await writeClient.createIfNotExists({
          _id: "siteSettings",
          _type: "siteSettings",
          brandName: stamped.brandName,
        });
        await writeClient
          .patch("siteSettings")
          .set({
            brandName: stamped.brandName,
            announcementTicker: stamped.announcementText,
            customizerConfig: serialized,
            configVersion: 2,
          })
          .commit();
        persistedToStudio = true;
      } catch (err) {
        persistedToStudio = false;
        studioError =
          err instanceof Error
            ? err.message
            : "Unable to persist siteSettings to Sanity.";
      }
    }

    return NextResponse.json(
      {
        ok: true,
        config: stamped,
        persistedToStudio,
        persistedToDisk,
        ...(studioError ? { studioError } : {}),
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to save storefront settings." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
