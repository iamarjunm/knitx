import { NextResponse } from "next/server";
import {
  DEFAULT_STOREFRONT_CONFIG,
  mergeStorefrontConfigV2,
  type StorefrontConfig,
} from "@/lib/core-catalog";
import {
  getMemoryConfig,
  getServerStorefrontConfig,
  readDiskConfig,
  setMemoryConfig,
  writeDiskConfig,
} from "@/lib/server-storefront-config";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
};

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
  const chosen = await getServerStorefrontConfig();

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
