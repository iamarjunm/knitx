import { NextResponse } from "next/server";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024; // 8 MB

function isAuthorizedAdmin(request: Request): boolean {
  const provided = (request.headers.get("x-knitx-admin-code") ?? "")
    .trim()
    .toUpperCase();
  const expected = (process.env.ADMIN_PASSCODE || "KNITX-ADMIN")
    .trim()
    .toUpperCase();
  return provided.length > 0 && provided === expected;
}

export async function POST(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json(
      { ok: false, error: "Invalid admin passcode." },
      { status: 401 }
    );
  }

  if (!hasSanityWriteToken) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "SANITY_API_WRITE_TOKEN is not configured. Add it to upload images to Sanity CDN.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Select an image file to upload." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported file format. Use JPG, PNG, WebP, or AVIF.",
        },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          ok: false,
          error: "Image must be between 1 byte and 8 MB.",
        },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeFilename = (file.name || `knitx-${Date.now()}.jpg`)
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .slice(0, 80);

    const asset = await writeClient.assets.upload("image", buffer, {
      filename: safeFilename,
      contentType: file.type,
    });

    if (!asset?.url) {
      return NextResponse.json(
        { ok: false, error: "Sanity did not return an asset URL." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      url: asset.url,
      assetId: asset._id,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Image upload to Sanity failed.",
      },
      { status: 500 }
    );
  }
}
