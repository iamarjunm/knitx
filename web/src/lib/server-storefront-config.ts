import fs from "node:fs/promises";
import path from "node:path";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  pickNewestStorefrontConfig,
  type StorefrontConfig,
  type StorefrontConfigCandidate,
  type StorefrontConfigSource,
} from "@/lib/core-catalog";
import { client } from "@/sanity/lib/client";
import { writeClient } from "@/sanity/lib/writeClient";

const DISK_CONFIG_PATH = path.join(
  process.cwd(),
  ".knitx-storefront-config.json"
);

const globalForSettings = globalThis as typeof globalThis & {
  __knitxMemoryConfig?: StorefrontConfig | null;
};

interface SiteSettingsDoc {
  _id: string;
  brandName?: string;
  announcementTicker?: string;
  customizerConfig?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function getMemoryConfig(): StorefrontConfig | null {
  return globalForSettings.__knitxMemoryConfig ?? null;
}

export function setMemoryConfig(config: StorefrontConfig): void {
  globalForSettings.__knitxMemoryConfig = config;
}

export async function readDiskConfig(): Promise<StorefrontConfig | null> {
  try {
    const raw = await fs.readFile(DISK_CONFIG_PATH, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (isRecord(parsed)) {
      return mergeStorefrontConfigV2(parsed, DEFAULT_STOREFRONT_CONFIG);
    }
  } catch {
    // Disk config may not exist yet or may be unreadable (e.g. serverless)
  }
  return null;
}

export async function writeDiskConfig(
  config: StorefrontConfig
): Promise<boolean> {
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

const STUDIO_READ_TIMEOUT_MS = 6000;

export async function readStudioConfig(): Promise<StorefrontConfig | null> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const token =
      process.env.SANITY_API_WRITE_TOKEN?.trim() ||
      process.env.SANITY_API_READ_TOKEN?.trim() ||
      undefined;
    const baseClient = token ? writeClient : client;
    const readClient = baseClient.withConfig({
      ...(token ? { token } : {}),
      perspective: "published",
      useCdn: false,
      maxRetries: 1,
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

export async function getServerStorefrontConfig(): Promise<{
  config: StorefrontConfig;
  source: StorefrontConfigSource;
}> {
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

  return {
    config: chosen.config,
    source: chosen.source,
  };
}
