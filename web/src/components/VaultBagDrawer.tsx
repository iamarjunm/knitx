"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Printer,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStorefrontConfig } from "@/context/StorefrontConfigContext";
import { useVault } from "@/context/VaultContext";
import { calculateBundleDiscount } from "@/lib/core-catalog";
import {
  readAccountPreferences,
  writeAccountPreferences,
} from "@/lib/account-preferences";
import { cn, formatInr, formatTimer } from "@/lib/utils";
import type { OrderReceipt, ProductTier } from "@/lib/types";

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  theme?: {
    color?: string;
    backdrop_color?: string;
  };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: {
    ondismiss?: () => void;
  };
}

interface RazorpayInstance {
  open: () => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface CreateOrderResponse {
  demoMode: boolean;
  orderId: string;
  amountPaise: number;
  amountInr: number;
  currency: string;
  keyId?: string;
  receipt: string;
  error?: string;
}

interface VerifyOrderResponse {
  ok: boolean;
  receipt?: OrderReceipt;
  error?: string;
}

const LEGACY_TO_LIGHT_IMAGE: Record<string, string> = {
  "/images/piece-1of1-kali.png": "/images/v12-drop-bomber-studio.jpg",
  "/images/piece-1of1-monolith.png": "/images/look-1of1-knit.jpg",
  "/images/piece-batch-puff.png": "/images/v12-core-hoodie-slate.jpg",
  "/images/look-batch-hoodie.jpg": "/images/v12-core-hoodie-slate.jpg",
  "/images/piece-batch-embroidery.png": "/images/look-batch-tee.jpg",
  "/images/piece-mystery-silhouette.png": "/images/look-mystery-veil.jpg",
};

function resolveStudioImage(url: string, tier: ProductTier): string {
  if (!url) {
    return tier === "one-of-one"
      ? "/images/v12-drop-bomber-studio.jpg"
      : "/images/v12-core-hoodie-slate.jpg";
  }
  return LEGACY_TO_LIGHT_IMAGE[url] ?? url;
}

export default function VaultBagDrawer() {
  const pathname = usePathname();
  const isPriveRoute = /^\/(prive|drops|archive|vote|submit|product)(\/|$)/.test(
    pathname || ""
  );
  const emptyPrimaryHref = isPriveRoute ? "/prive" : "/core";
  const emptyPrimaryLabel = isPriveRoute ? "Explore KNITX Privé" : "Explore KNITX Core";
  const { user } = useAuth();
  const { config } = useStorefrontConfig();
  const isCorePreorder = config.coreStore?.orderMode === "preorder";
  const preorderShipDate = config.coreStore?.preorderShipDate?.trim() || "";
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    cartTotalInr,
    reservationSecondsLeft,
    waitlistPass,
    recentOrder,
    setRecentOrder,
  } = useVault();

  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    label: string;
    promoDiscountInr: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processingStage, setProcessingStage] = useState<
    null | "initializing" | "authorizing" | "verifying"
  >(null);

  const bundleDiscountInr = calculateBundleDiscount(
    cart.map((item) => ({
      title: item.product.title,
      priceInr: item.product.priceInr,
      quantity: item.quantity,
    })),
    config.coreStore?.bundleDiscountInr ?? 0
  );
  const promoDiscountInr = appliedPromo?.promoDiscountInr ?? 0;
  const finalTotalInr = Math.max(
    0,
    cartTotalInr - bundleDiscountInr - promoDiscountInr
  );

  const handleApplyPromo = async () => {
    setPromoError(null);
    const trimmed = promoInput.trim();
    if (!trimmed) {
      setPromoError("Enter a promo or reward code.");
      return;
    }

    setPromoLoading(true);
    try {
      const res = await fetch("/api/offers/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: trimmed,
          items: cart,
          subtotalInr: cartTotalInr,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        valid?: boolean;
        code?: string;
        label?: string;
        promoDiscountInr?: number;
        error?: string;
      };
      if (!res.ok || !data.valid || !data.code) {
        setAppliedPromo(null);
        setPromoError(data.error || "Invalid or expired promo code.");
        return;
      }
      setAppliedPromo({
        code: data.code,
        label: data.label || data.code,
        promoDiscountInr: Number(data.promoDiscountInr) || 0,
      });
    } catch {
      setPromoError("Unable to validate promo code right now.");
    } finally {
      setPromoLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartRef = useRef(cart);
  useEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  // Re-validate or clear applied promo whenever bag subtotal changes
  useEffect(() => {
    const activeCode = appliedPromo?.code;
    if (!activeCode) return;
    if (cartTotalInr <= 0) {
      setAppliedPromo(null);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/offers/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: activeCode,
            items: cartRef.current,
            subtotalInr: cartTotalInr,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          valid?: boolean;
          code?: string;
          label?: string;
          promoDiscountInr?: number;
        };
        if (cancelled) return;
        if (!res.ok || !data.valid || !data.code) {
          setAppliedPromo(null);
          return;
        }
        setAppliedPromo({
          code: data.code,
          label: data.label || data.code,
          promoDiscountInr: Number(data.promoDiscountInr) || 0,
        });
      } catch {
        // Keep current state if validation endpoint is temporarily unavailable
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cartTotalInr, appliedPromo?.code]);

  useEffect(() => {
    if (cartOpen) {
      const savedPrefs = user?.uid ? readAccountPreferences(user.uid) : null;
      setFullName(
        (prev) =>
          prev ||
          savedPrefs?.fullName ||
          user?.displayName ||
          waitlistPass?.name ||
          ""
      );
      if (savedPrefs) {
        setPhone((prev) => prev || savedPrefs.phone);
        setAddress((prev) => prev || savedPrefs.address);
        setCity((prev) => prev || savedPrefs.city);
        setPincode((prev) => prev || savedPrefs.pincode);
      }
      setError(null);
    }
  }, [cartOpen, user, waitlistPass]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (recentOrder) setRecentOrder(null);
        else if (cartOpen && !processingStage) setCartOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cartOpen, recentOrder, processingStage, setCartOpen, setRecentOrder]);

  const customerEmail =
    user?.email || waitlistPass?.email || "collector@knitx.in";

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cart.length === 0) {
      setError("Your bag is currently empty.");
      return;
    }

    if (
      !fullName.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !pincode.trim()
    ) {
      setError("Please complete all shipping fields before checkout.");
      return;
    }

    const cleanPincode = pincode.replace(/\D/g, "");
    if (cleanPincode.length !== 6) {
      setError("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    const shippingAddress = `${address.trim()}, ${city.trim()} - ${cleanPincode} (+91 ${phone.trim()})`;
    setProcessingStage("initializing");

    try {
      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          customerName: fullName.trim(),
          customerEmail,
          ...(appliedPromo?.code ? { promoCode: appliedPromo.code } : {}),
        }),
      });

      const orderData = (await createRes.json()) as CreateOrderResponse;
      if (!createRes.ok || !orderData.orderId) {
        throw new Error(orderData.error || "Unable to initialize checkout order.");
      }

      const verifyOrder = async (payload: {
        razorpay_order_id?: string;
        razorpay_payment_id?: string;
        razorpay_signature?: string;
        orderId?: string;
        demoMode: boolean;
      }) => {
        setProcessingStage("verifying");
        const verifyRes = await fetch("/api/razorpay/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...payload,
            items: cart,
            customerName: fullName.trim(),
            customerEmail,
            shippingAddress,
            customerPhone: phone.trim(),
            ...(appliedPromo?.code ? { promoCode: appliedPromo.code } : {}),
            uid: user?.uid,
          }),
        });

        const verified = (await verifyRes.json()) as VerifyOrderResponse;
        if (!verifyRes.ok || !verified.ok || !verified.receipt) {
          throw new Error(verified.error || "Payment verification failed.");
        }

        if (user?.uid) {
          const existingPrefs = readAccountPreferences(user.uid);
          writeAccountPreferences(user.uid, {
            ...existingPrefs,
            fullName: fullName.trim(),
            phone: phone.trim(),
            address: address.trim(),
            city: city.trim(),
            pincode: cleanPincode,
          });
        }
        setRecentOrder(verified.receipt);
        clearCart();
        setCartOpen(false);
        setProcessingStage(null);
      };

      // Live Razorpay checkout modal when configured
      if (
        !orderData.demoMode &&
        orderData.keyId &&
        typeof window !== "undefined" &&
        window.Razorpay
      ) {
        const rzp = new window.Razorpay({
          key: orderData.keyId,
          amount: orderData.amountPaise,
          currency: orderData.currency || "INR",
          name: "KNITX",
          description: `Limited Edition Allocation · ${orderData.receipt}`,
          order_id: orderData.orderId,
          prefill: {
            name: fullName.trim(),
            email: customerEmail,
            contact: phone.trim(),
          },
          theme: {
            color: "#111111",
            backdrop_color: "#F6F4EF",
          },
          handler: (response) => {
            verifyOrder({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              demoMode: false,
            }).catch((err) => {
              setError(
                err instanceof Error ? err.message : "Verification error."
              );
              setProcessingStage(null);
            });
          },
          modal: {
            ondismiss: () => {
              setProcessingStage(null);
            },
          },
        });
        rzp.open();
        return;
      }

      // Smooth local preview settlement
      setProcessingStage("authorizing");
      await new Promise((resolve) => setTimeout(resolve, 1100));
      await verifyOrder({
        orderId: orderData.orderId,
        demoMode: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Checkout was interrupted. Please try again."
      );
      setProcessingStage(null);
    }
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, (reservationSecondsLeft / 600) * 100)
  );
  const isUrgent = reservationSecondsLeft > 0 && reservationSecondsLeft <= 180;
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Editorial Slide-Over Bag Drawer */}
      <AnimatePresence>
        {mounted && cartOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Bag"
            className="fixed inset-0 z-50 flex justify-end"
          >
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => !processingStage && setCartOpen(false)}
              className="absolute inset-0 bg-ink/30 backdrop-blur-xs"
            />

            {/* Drawer Panel — Theme-Adaptive Obsidian/Gold on Privé vs Warm Alabaster on House/Core */}
            <motion.aside
              id="kx-bag-drawer"
              data-theme-mode={isPriveRoute ? "prive" : "alabaster"}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "relative z-10 flex h-full w-full max-w-lg flex-col border-l shadow-[-24px_0_80px_rgba(17,17,15,0.28)]",
                isPriveRoute
                  ? "border-[#C9A96E]/25 bg-[#0A0A0D] text-[#F5F0E8]"
                  : "border-[#DDD7CB] bg-[#FAF9F7] text-[#111110]"
              )}
            >
              {/* Header */}
              <div
                className={cn(
                  "flex items-center justify-between border-b px-6 py-5 sm:px-7",
                  isPriveRoute
                    ? "border-white/10 bg-[#0F0F13]"
                    : "border-[#DDD7CB] bg-[#F3F0E9]/85"
                )}
              >
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h2
                    className={cn(
                      "font-syne text-xl font-extrabold tracking-[-0.02em] uppercase",
                      isPriveRoute ? "text-[#F5F0E8]" : "text-[#111110]"
                    )}
                  >
                    YOUR BAG
                  </h2>
                  <span
                    className={cn(
                      "font-mono text-[11px] tracking-[0.14em] uppercase",
                      isPriveRoute ? "text-[#C9A96E]" : "text-[#6A655D]"
                    )}
                  >
                    ({totalQuantity})
                  </span>
                  {isCorePreorder ? (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-[0.14em]",
                        isPriveRoute
                          ? "border border-[#C9A96E]/40 bg-[#C9A96E]/15 text-[#C9A96E]"
                          : "bg-[#111110] text-[#FAF9F7]"
                      )}
                    >
                      PRE-ORDER{preorderShipDate ? ` · ${preorderShipDate}` : ""}
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  onClick={() => !processingStage && setCartOpen(false)}
                  aria-label="Close bag"
                  className={cn(
                    "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-colors",
                    isPriveRoute
                      ? "border-white/15 bg-white/[0.04] text-[#C9A96E] hover:border-[#C9A96E]"
                      : "border-[#DDD7CB] bg-[#FFFFFF] text-[#6A655D] hover:border-[#111110] hover:text-[#111110]"
                  )}
                >
                  <X className="h-4 w-4 stroke-[1.75]" />
                </button>
              </div>

              {/* Minimalist Reservation Timer Strip */}
              {cart.length > 0 && reservationSecondsLeft > 0 && (
                <div className="border-b border-[#DDD7CB] bg-[#F7F5F0] px-6 py-3 sm:px-7">
                  <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.12em] uppercase">
                    <span className="flex items-center gap-2 text-[#6A655D]">
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          isUrgent ? "bg-[#8E1C1C]" : "bg-[#9A7B4F]"
                        )}
                      />
                      Held for{" "}
                      <span
                        className={cn(
                          "font-semibold",
                          isUrgent ? "text-[#8E1C1C]" : "text-[#111110]"
                        )}
                      >
                        {formatTimer(reservationSecondsLeft)}
                      </span>
                    </span>
                    <span className="text-[10px] text-[#9A7B4F]">
                      Current Edition
                    </span>
                  </div>
                  <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-[#DDD7CB]">
                    <div
                      style={{ width: `${progressPercent}%` }}
                      className={cn(
                        "h-full transition-all duration-1000",
                        isUrgent ? "bg-[#8E1C1C]" : "bg-[#111110]"
                      )}
                    />
                  </div>
                </div>
              )}

              {/* Processing Overlay */}
              <AnimatePresence>
                {processingStage && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-surface/95 px-8 text-center backdrop-blur-xs"
                  >
                    <Loader2 className="h-6 w-6 animate-spin stroke-[1.5] text-ink" />
                    <p className="mt-5 font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                      Secure Checkout
                    </p>
                    <h3 className="mt-2 font-serif text-2xl text-ink">
                      {processingStage === "initializing" &&
                        "Reserving your numbered edition…"}
                      {processingStage === "authorizing" &&
                        "Confirming payment authorization…"}
                      {processingStage === "verifying" &&
                        "Issuing your archival certificate…"}
                    </h3>
                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
                      Please keep this window open while we confirm your
                      numbered edition allocation with our atelier.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Drawer Content */}
              {cart.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                  <p
                    className={cn(
                      "font-mono text-[10px] tracking-[0.22em] uppercase",
                      isPriveRoute ? "text-[#C9A96E]" : "text-[#6A655D]"
                    )}
                  >
                    {isPriveRoute ? "KNITX PRIVÉ · SALON BAG" : "KNITX · CORE & ATELIER"}
                  </p>
                  <h3
                    className={cn(
                      "mt-3 font-editorial text-3xl italic tracking-[-0.01em]",
                      isPriveRoute ? "text-[#F5F0E8]" : "text-[#111110]"
                    )}
                  >
                    Your bag is empty.
                  </h3>
                  <p
                    className={cn(
                      "mt-3 max-w-xs text-sm leading-relaxed",
                      isPriveRoute ? "text-[#9D9589]" : "text-[#6A655D]"
                    )}
                  >
                    {isPriveRoute
                      ? "Explore numbered Privé releases and handmade 1-of-1 editions cut strictly to order."
                      : "Explore the heavyweight KNITX Core wardrobe or build a coordinated monochrome set."}
                  </p>
                  <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                    <Link
                      href={emptyPrimaryHref}
                      onClick={() => setCartOpen(false)}
                      className={cn(
                        "inline-flex items-center justify-center gap-2.5 px-7 py-3.5 font-mono text-[11px] font-bold tracking-[0.16em] uppercase transition-opacity hover:opacity-90",
                        isPriveRoute
                          ? "bg-[#C9A96E] text-[#070709]"
                          : "bg-[#111110] text-[#FAF9F7]"
                      )}
                    >
                      <span>{emptyPrimaryLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={isPriveRoute ? "/core" : "/prive"}
                      onClick={() => setCartOpen(false)}
                      className={cn(
                        "inline-flex items-center justify-center gap-2 border px-6 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors",
                        isPriveRoute
                          ? "border-white/20 text-[#F5F0E8] hover:border-[#C9A96E]"
                          : "border-[#111110]/20 text-[#111110] hover:border-[#111110]"
                      )}
                    >
                      <span>{isPriveRoute ? "KNITX Core" : "KNITX Privé"}</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col overflow-y-auto">
                  {/* Product Rows */}
                  <div className="divide-y divide-hairline border-b border-hairline px-6 sm:px-7">
                    {cart.map((item) => {
                      const isOneOfOne = item.product.tier === "one-of-one";
                      return (
                        <div
                          key={`${item.product._id}-${item.size}`}
                          className="flex gap-4 py-5"
                        >
                          <div className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-stone">
                            <Image
                              src={resolveStudioImage(
                                item.product.imageUrl,
                                item.product.tier
                              )}
                              alt={item.product.title}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          </div>

                          <div className="flex flex-1 flex-col justify-between py-0.5">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <span
                                  className={cn(
                                    "font-mono text-[10px] tracking-[0.14em] uppercase",
                                    isOneOfOne ? "text-vermilion" : "text-muted"
                                  )}
                                >
                                  {item.product.serialCode} ·{" "}
                                  {isOneOfOne ? "1 OF 1" : "Small-Batch"}
                                </span>
                                <button
                                  type="button"
                                  suppressHydrationWarning
                                  onClick={() =>
                                    removeFromCart(item.product._id, item.size)
                                  }
                                  aria-label={`Remove ${item.product.title}`}
                                  className="cursor-pointer text-muted transition-colors hover:text-vermilion"
                                >
                                  <Trash2 className="h-3.5 w-3.5 stroke-[1.5]" />
                                </button>
                              </div>

                              <h3 className="mt-1 text-sm font-medium text-ink">
                                {item.product.title}
                              </h3>

                              <p className="mt-1 font-mono text-[11px] text-muted">
                                Size {item.size} · Qty {item.quantity} ·{" "}
                                {item.product.gsmWeight}
                              </p>
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              <div className="inline-flex items-center border border-hairline bg-paper/60">
                                <button
                                  type="button"
                                  suppressHydrationWarning
                                  onClick={() =>
                                    updateCartQuantity(
                                      item.product._id,
                                      item.size,
                                      -1
                                    )
                                  }
                                  aria-label={`Decrease quantity of ${item.product.title}`}
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center font-mono text-xs text-ink transition-colors hover:bg-ink hover:text-paper"
                                >
                                  -
                                </button>
                                <span className="min-w-[26px] text-center font-mono text-[11px] font-medium tabular-nums text-ink">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  suppressHydrationWarning
                                  onClick={() =>
                                    updateCartQuantity(
                                      item.product._id,
                                      item.size,
                                      1
                                    )
                                  }
                                  aria-label={`Increase quantity of ${item.product.title}`}
                                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center font-mono text-xs text-ink transition-colors hover:bg-ink hover:text-paper"
                                >
                                  +
                                </button>
                              </div>
                              <span className="font-mono text-sm font-medium text-ink">
                                {formatInr(
                                  item.product.priceInr * item.quantity
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Complete-the-Set Bundle Progress / AOV Upsell */}
                  {(() => {
                    const configuredDiscount =
                      config.coreStore?.bundleDiscountInr ?? 0;
                    if (cart.length === 0 || configuredDiscount <= 0) {
                      return null;
                    }
                    const hasTopInCart = cart.some((item) =>
                      /hoodie|sweatshirt|crewneck/i.test(item.product.title)
                    );
                    const hasBottomInCart = cart.some((item) =>
                      /jogger|trouser/i.test(item.product.title)
                    );
                    if (bundleDiscountInr > 0) {
                      return (
                        <div className="border-b border-emerald-200 bg-emerald-50 px-6 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-800 sm:px-7">
                          COMPLETE-THE-SET UNLOCKED · −{formatInr(bundleDiscountInr)}{" "}
                          AUTO-APPLIED
                        </div>
                      );
                    }
                    if (hasTopInCart !== hasBottomInCart) {
                      return (
                        <div className="flex items-center justify-between gap-3 border-b border-hairline bg-stone/60 px-6 py-3 sm:px-7">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
                            Add any KNITX Core{" "}
                            {hasTopInCart ? "Jogger" : "Hoodie or Sweatshirt"}{" "}
                            to save {formatInr(configuredDiscount)} automatically
                          </span>
                          <Link
                            href="/core"
                            onClick={() => setCartOpen(false)}
                            className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-ink underline underline-offset-4 hover:opacity-70"
                          >
                            Pair Now →
                          </Link>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Indian Shipping Form */}
                  <form
                    onSubmit={handleCheckout}
                    className="flex flex-1 flex-col justify-between px-6 py-6 sm:px-7"
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-[10px] tracking-[0.18em] text-ink uppercase">
                          India Dispatch Details
                        </p>
                        <span className="font-mono text-[10px] tracking-[0.12em] text-muted uppercase">
                          Complimentary Insured Air
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          suppressHydrationWarning
                          type="text"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Full Name"
                          required
                          className="w-full border border-hairline bg-paper/50 px-3.5 py-3 text-base text-ink placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:outline-none sm:py-2.5 sm:text-sm"
                        />
                        <div className="flex border border-hairline bg-paper/50 focus-within:border-ink focus-within:bg-surface">
                          <span className="flex items-center border-r border-hairline px-3 font-mono text-xs text-muted">
                            +91
                          </span>
                          <input
                            suppressHydrationWarning
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="98XXXXXXXX"
                            required
                            className="w-full bg-transparent px-3 py-3 text-base text-ink placeholder:text-muted/60 focus:outline-none sm:py-2.5 sm:text-sm"
                          />
                        </div>
                      </div>

                      <input
                        suppressHydrationWarning
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Flat, Building, Street & Landmark"
                        required
                        className="w-full border border-hairline bg-paper/50 px-3.5 py-3 text-base text-ink placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:outline-none sm:py-2.5 sm:text-sm"
                      />

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <input
                          suppressHydrationWarning
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City"
                          required
                          className="w-full border border-hairline bg-paper/50 px-3.5 py-3 text-base text-ink placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:outline-none sm:py-2.5 sm:text-sm"
                        />
                        <input
                          suppressHydrationWarning
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={pincode}
                          onChange={(e) =>
                            setPincode(e.target.value.replace(/\D/g, ""))
                          }
                          placeholder="Pincode (6 digits)"
                          required
                          className="w-full border border-hairline bg-paper/50 px-3.5 py-3 font-mono text-base text-ink placeholder:font-sans placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:outline-none sm:py-2.5 sm:text-sm"
                        />
                      </div>

                      {error && (
                        <div className="flex items-start gap-2 border border-vermilion/30 bg-vermilion/5 p-3 text-xs text-vermilion">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}
                    </div>

                    {/* Promo / Reward Code Input */}
                    <div className="mt-6 border-t border-hairline pt-4">
                      <div className="flex gap-2">
                        <input
                          id="kx-bag-promo-input"
                          type="text"
                          suppressHydrationWarning
                          value={promoInput}
                          onChange={(e) => {
                            setPromoInput(e.target.value);
                            if (promoError) setPromoError(null);
                          }}
                          placeholder="Promo or reward code"
                          aria-label="Promo or reward code"
                          className="h-10 flex-1 border border-hairline bg-paper/50 px-3 font-mono text-xs uppercase text-ink placeholder:font-sans placeholder:normal-case placeholder:text-muted/60 focus:border-ink focus:bg-surface focus:outline-none"
                        />
                        <button
                          id="kx-bag-promo-apply"
                          type="button"
                          suppressHydrationWarning
                          disabled={promoLoading}
                          onClick={() => void handleApplyPromo()}
                          className="h-10 cursor-pointer border border-ink bg-ink px-4 font-mono text-[10px] font-semibold tracking-[0.16em] text-paper uppercase transition-opacity hover:opacity-85 disabled:opacity-50"
                        >
                          {promoLoading ? "..." : "APPLY"}
                        </button>
                      </div>
                      {promoError ? (
                        <p className="mt-2 font-mono text-[10px] text-vermilion">
                          {promoError}
                        </p>
                      ) : null}
                      {appliedPromo ? (
                        <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-emerald-700 uppercase">
                          <span>
                            {appliedPromo.code} APPLIED ({appliedPromo.label})
                          </span>
                          <button
                            type="button"
                            suppressHydrationWarning
                            onClick={() => {
                              setAppliedPromo(null);
                              setPromoInput("");
                            }}
                            className="cursor-pointer underline"
                          >
                            REMOVE
                          </button>
                        </div>
                      ) : null}
                    </div>

                    {/* Totals & Razorpay CTA */}
                    <div className="mt-5 border-t border-hairline pt-5">
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between text-muted">
                          <span>Subtotal</span>
                          <span className="font-mono text-ink">
                            {formatInr(cartTotalInr)}
                          </span>
                        </div>
                        <div className="flex justify-between text-muted">
                          <span>Insured Courier (Pan-India)</span>
                          <span className="text-ink">Complimentary</span>
                        </div>
                        {bundleDiscountInr > 0 || promoDiscountInr > 0 ? (
                          <div
                            id="kx-bag-discount-row"
                            className="space-y-1 border-t border-hairline pt-2 text-emerald-700"
                          >
                            {bundleDiscountInr > 0 ? (
                              <div className="flex justify-between font-medium">
                                <span>Complete-the-Set Bundle</span>
                                <span className="font-mono">
                                  −{formatInr(bundleDiscountInr)}
                                </span>
                              </div>
                            ) : null}
                            {promoDiscountInr > 0 && appliedPromo ? (
                              <div className="flex justify-between font-medium">
                                <span>Promo ({appliedPromo.code})</span>
                                <span className="font-mono">
                                  −{formatInr(promoDiscountInr)}
                                </span>
                              </div>
                            ) : null}
                          </div>
                        ) : null}
                        <div className="flex items-baseline justify-between border-t border-hairline pt-3 text-sm font-medium text-ink">
                          <span>Total</span>
                          <span className="font-mono text-base font-medium">
                            {formatInr(finalTotalInr)}
                          </span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        suppressHydrationWarning
                        disabled={Boolean(processingStage)}
                        className="mt-5 flex w-full cursor-pointer items-center justify-center rounded-full bg-[#0A0A0A] py-4 font-sans text-xs font-semibold tracking-[0.16em] text-white uppercase transition-colors hover:bg-[#1E1E22] disabled:opacity-50"
                      >
                        Complete Order — {formatInr(finalTotalInr)}
                      </button>

                      <p className="mt-3 text-center font-mono text-[10px] tracking-[0.12em] text-[#6A655D] uppercase">
                        UPI · Cards · Netbanking · 100% Encrypted Checkout
                      </p>
                    </div>
                  </form>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Archival Certificate of Authenticity (Letterpress Cotton Card) */}
      <AnimatePresence>
        {mounted && recentOrder && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Archival Certificate of Authenticity"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRecentOrder(null)}
              className="absolute inset-0 bg-ink/40 backdrop-blur-xs"
            />

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto border border-hairline bg-paper p-3 shadow-2xl sm:p-4"
            >
              {/* Inner Cotton Letterpress Frame */}
              <div className="border border-ink/20 bg-paper px-6 py-7 sm:px-9 sm:py-9">
                {/* Top Seal Row */}
                <div className="flex items-center justify-between border-b border-hairline pb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-vermilion" />
                    <span className="font-mono text-[10px] tracking-[0.22em] text-ink uppercase">
                      KNITX · Archival Provenance
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    {recentOrder.isDemo && (
                      <span className="border border-hairline bg-stone px-2 py-0.5 font-mono text-[9px] tracking-[0.14em] text-muted uppercase">
                        Preview Receipt
                      </span>
                    )}
                    <button
                      type="button"
                      suppressHydrationWarning
                      onClick={() => setRecentOrder(null)}
                      aria-label="Close certificate"
                      className="cursor-pointer text-muted transition-colors hover:text-ink"
                    >
                      <X className="h-4 w-4 stroke-[1.5]" />
                    </button>
                  </div>
                </div>

                {/* Letterpress Heading */}
                <div className="py-7 text-center">
                  <p className="font-mono text-[10px] tracking-[0.24em] text-muted uppercase">
                    Limited Edition · KNITX India
                  </p>
                  <h2 className="mt-3 font-editorial text-4xl leading-tight text-ink sm:text-[42px]">
                    Certificate of{" "}
                    <span className="italic">Authenticity</span>
                  </h2>
                  <p className="mt-3 text-sm text-muted">
                    Issued to{" "}
                    <span className="font-medium text-ink">
                      {recentOrder.customerName}
                    </span>{" "}
                    ({recentOrder.customerEmail})
                  </p>
                </div>

                {/* Ledger Metadata */}
                <div className="grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-3">
                  <div className="bg-surface px-4 py-3.5">
                    <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
                      Edition Order
                    </p>
                    <p className="mt-1 font-mono text-xs font-medium text-ink">
                      {recentOrder.orderNumber}
                    </p>
                  </div>
                  <div className="bg-surface px-4 py-3.5">
                    <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
                      Payment Reference
                    </p>
                    <p className="mt-1 truncate font-mono text-xs text-ink">
                      {recentOrder.paymentId}
                    </p>
                  </div>
                  <div className="bg-surface px-4 py-3.5">
                    <p className="font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
                      Est. Dispatch
                    </p>
                    <p className="mt-1 font-mono text-xs text-ink">
                      {recentOrder.estimatedShipDate}
                    </p>
                  </div>
                </div>

                {/* Allocated Garments */}
                <div className="mt-6 border-t border-hairline pt-5">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    Registered Silhouettes
                  </p>
                  <div className="mt-3 divide-y divide-hairline border-y border-hairline">
                    {recentOrder.items.map((item) => (
                      <div
                        key={`${item.product._id}-${item.size}`}
                        className="flex items-baseline justify-between gap-4 py-3.5"
                      >
                        <div>
                          <p className="text-sm font-medium text-ink">
                            {item.product.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] tracking-[0.1em] text-muted uppercase">
                            {item.product.serialCode} · Size {item.size} · Qty{" "}
                            {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono text-xs text-ink">
                          {formatInr(item.product.priceInr * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sample-First Note */}
                <p className="mt-5 text-xs leading-relaxed text-muted">
                  Your allocation has entered our sample-first cut &amp; sew
                  schedule. Each garment is hand-cut from our
                  master studio pattern, finished individually, and sealed with
                  its edition stamp prior to insured dispatch.
                </p>

                {/* Total Settled */}
                <div className="mt-6 flex items-baseline justify-between border-t border-hairline pt-4">
                  <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                    Total Settled
                  </span>
                  <span className="font-mono text-base font-medium text-ink">
                    {formatInr(recentOrder.totalAmountInr)}
                  </span>
                </div>

                {/* Actions */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => window.print()}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-2 border border-hairline bg-surface py-3 text-xs font-medium tracking-[0.12em] text-ink uppercase transition-colors hover:border-ink"
                  >
                    <Printer className="h-3.5 w-3.5 stroke-[1.5]" />
                    <span>Print</span>
                  </button>
                  <Link
                    href="/account"
                    onClick={() => setRecentOrder(null)}
                    className="flex flex-1 items-center justify-center border border-ink bg-surface py-3 text-xs font-medium tracking-[0.12em] text-ink uppercase transition-colors hover:bg-ink hover:text-paper"
                  >
                    Track in My Account
                  </Link>
                  <button
                    type="button"
                    suppressHydrationWarning
                    onClick={() => setRecentOrder(null)}
                    className="flex-1 cursor-pointer bg-ink py-3 text-xs font-medium tracking-[0.12em] text-paper uppercase transition-opacity hover:opacity-88"
                  >
                    Done
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
