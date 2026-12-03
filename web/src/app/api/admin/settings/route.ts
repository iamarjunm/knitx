import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import { client } from "@/sanity/lib/client";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const globalForSettings = globalThis as typeof globalThis & {
  __knitxMemoryConfig?: StorefrontConfig | null;
  __knitxMemoryDirty?: boolean;
};

function getMemoryConfig(): StorefrontConfig | null {
  return globalForSettings.__knitxMemoryConfig ?? null;
}

function setMemoryConfig(config: StorefrontConfig, dirty = false): void {
  globalForSettings.__knitxMemoryConfig = config;
  globalForSettings.__knitxMemoryDirty = dirty;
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

export async function GET() {
  const mem = getMemoryConfig();
  if (mem && (!hasSanityWriteToken || globalForSettings.__knitxMemoryDirty)) {
    return NextResponse.json({
      ok: true,
      config: mem,
      source: "memory" as const,
    });
  }

  try {
    const readClient = hasSanityWriteToken ? writeClient : client;
    const settingsDoc = await readClient.fetch<SiteSettingsDoc | null>(
      `*[_type == "siteSettings"][0]{ _id, brandName, announcementTicker, customizerConfig }`,
      {},
      { cache: "no-store" }
    );

    if (settingsDoc?.customizerConfig) {
      try {
        const parsed: unknown = JSON.parse(settingsDoc.customizerConfig);
        if (isRecord(parsed)) {
          const merged = mergeStorefrontConfigV2(
            parsed,
            DEFAULT_STOREFRONT_CONFIG
          );
          const config: StorefrontConfig = {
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
          return NextResponse.json({
            ok: true,
            config,
            source: "studio" as const,
          });
        }
      } catch {
        // Malformed customizerConfig JSON — fall through to memory/default
      }
    }
  } catch {
    // Sanity unreachable or unconfigured — fall through to memory/default
  }

  return NextResponse.json({
    ok: true,
    config: mem ?? DEFAULT_STOREFRONT_CONFIG,
    source: mem ? ("memory" as const) : ("default" as const),
  });
}

export async function POST(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passcode." },
      { status: 401 }
    );
  }

  try {
    const body: unknown = await request.json();
    const rawConfig = isRecord(body) && "config" in body ? body.config : body;

    if (!isRecord(rawConfig)) {
      return NextResponse.json(
        { ok: false, error: "A valid config object is required." },
        { status: 400 }
      );
    }

    const merged = mergeStorefrontConfigV2(
      rawConfig,
      DEFAULT_STOREFRONT_CONFIG
    );
    setMemoryConfig(merged, !hasSanityWriteToken);

    let persistedToStudio = false;

    if (hasSanityWriteToken) {
      try {
        const existingId = await writeClient.fetch<string | null>(
          `*[_type == "siteSettings"][0]._id`,
          {},
          { cache: "no-store" }
        );

        const serialized = JSON.stringify(merged);

        if (existingId) {
          await writeClient
            .patch(existingId)
            .set({
              brandName: merged.brandName,
              announcementTicker: merged.announcementText,
              customizerConfig: serialized,
            })
            .commit();
        } else {
          await writeClient.createOrReplace({
            _id: "siteSettings",
            _type: "siteSettings",
            brandName: merged.brandName,
            announcementTicker: merged.announcementText,
            customizerConfig: serialized,
          });
        }
        persistedToStudio = true;
        setMemoryConfig(merged, false);
      } catch {
        persistedToStudio = false;
        setMemoryConfig(merged, true);
      }
    }

    return NextResponse.json({
      ok: true,
      config: merged,
      persistedToStudio,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to save storefront settings." },
      { status: 500 }
    );
  }
}
