import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { hasSanityWriteToken, writeClient } from "@/sanity/lib/writeClient";

export const dynamic = "force-dynamic";

interface RazorpayWebhookBody {
  event?: string;
  payload?: {
    payment?: {
      entity?: {
        id?: string;
        order_id?: string;
        amount?: number;
        currency?: string;
        status?: string;
        email?: string;
        contact?: string;
        notes?: Record<string, string>;
      };
    };
  };
}

function verifyWebhookSignature(
  rawBody: string,
  signature: string,
  secret: string
): boolean {
  if (!rawBody || !signature || !secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  const sigBuf = Buffer.from(signature.trim(), "utf8");
  if (expectedBuf.length !== sigBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, sigBuf);
}

export async function POST(request: Request) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET?.trim() || "";
    if (!webhookSecret) {
      return NextResponse.json(
        { ok: false, error: "Razorpay webhook secret is not configured." },
        { status: 503 }
      );
    }

    const signature = request.headers.get("x-razorpay-signature") ?? "";
    const rawBody = await request.text();

    if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      return NextResponse.json(
        { ok: false, error: "Invalid Razorpay webhook signature." },
        { status: 400 }
      );
    }

    const parsed = JSON.parse(rawBody) as RazorpayWebhookBody;
    const eventName = parsed.event || "";

    if (eventName !== "payment.captured" && eventName !== "order.paid") {
      return NextResponse.json({
        ok: true,
        ignored: true,
        event: eventName,
      });
    }

    const entity = parsed.payload?.payment?.entity;
    const paymentId = entity?.id?.trim();
    if (!paymentId) {
      return NextResponse.json(
        { ok: false, error: "Missing payment entity id." },
        { status: 400 }
      );
    }

    let persisted = false;
    if (hasSanityWriteToken) {
      try {
        const existingId = await writeClient.fetch<string | null>(
          `*[_type == "order" && (razorpayPaymentId == $paymentId || paymentId == $paymentId)][0]._id`,
          { paymentId },
          { cache: "no-store" }
        );

        const totalAmountInr =
          typeof entity?.amount === "number" && Number.isFinite(entity.amount)
            ? Math.max(0, Math.round(entity.amount / 100))
            : 0;
        const notes = entity?.notes ?? {};
        const fulfillmentType =
          notes.fulfillmentType === "preorder" ? "preorder" : "in_stock";

        if (existingId) {
          await writeClient
            .patch(existingId)
            .set({
              paymentStatus: "paid",
              razorpayOrderId: entity?.order_id || undefined,
              ...(notes.preorderShipDate
                ? { preorderShipDate: notes.preorderShipDate }
                : {}),
              fulfillmentType,
            })
            .commit();
        } else {
          await writeClient.createIfNotExists({
            _id: `order-rzp-${paymentId}`,
            _type: "order",
            orderNumber: `KX-RZP-${paymentId.slice(-6).toUpperCase()}`,
            customerName: notes.customerName || "KNITX Collector",
            customerEmail:
              (entity?.email || notes.customerEmail || "collector@knitx.in")
                .trim()
                .toLowerCase(),
            customerPhone: entity?.contact || undefined,
            shippingAddress: "India",
            razorpayOrderId: entity?.order_id || undefined,
            razorpayPaymentId: paymentId,
            paymentStatus: "paid",
            productionStage: "sample_confirmed",
            fulfillmentType,
            ...(notes.preorderShipDate
              ? { preorderShipDate: notes.preorderShipDate }
              : {}),
            totalAmountInr,
            createdAt: new Date().toISOString(),
            items: [],
          });
        }
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    return NextResponse.json({
      ok: true,
      event: eventName,
      paymentId,
      persisted,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Unable to process Razorpay webhook." },
      { status: 500 }
    );
  }
}
