import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { StorefrontConfigProvider } from "@/context/StorefrontConfigContext";
import { AuthProvider } from "@/context/AuthContext";
import { VaultProvider } from "@/context/VaultContext";
import { SanityLive } from "@/sanity/lib/live";
import { getServerStorefrontConfig } from "@/lib/server-storefront-config";
import FlagshipShell from "@/components/flagship/FlagshipShell";
import AuthModal from "@/components/AuthModal";
import VaultBagDrawer from "@/components/VaultBagDrawer";

export const dynamic = "force-dynamic";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap";

export const metadata: Metadata = {
  title: "KNITX — Limited-Edition Streetwear & Core Wardrobe",
  description:
    "Numbered Indian streetwear cut to order with zero deadstock. Curated limited-batch drops alongside the heavyweight KNITX CORE wardrobe.",
  openGraph: {
    title: "KNITX — Limited-Edition Streetwear House",
    description:
      "Limited-batch drops, one-of-one collector works, and the heavyweight KNITX CORE wardrobe. Account-based waitlist & community access.",
    type: "website",
    locale: "en_IN",
    siteName: "KNITX",
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  colorScheme: "light",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { config: initialConfig, source: initialSource } =
    await getServerStorefrontConfig();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-white font-sans text-black antialiased"
      >
        <Script
          src="https://checkout.razorpay.com/v1/checkout.js"
          strategy="lazyOnload"
        />
        <StorefrontConfigProvider
          initialConfig={initialConfig}
          initialSource={initialSource}
        >
          <AuthProvider>
            <VaultProvider>
              <FlagshipShell>{children}</FlagshipShell>
              <AuthModal />
              <VaultBagDrawer />
              <SanityLive />
            </VaultProvider>
          </AuthProvider>
        </StorefrontConfigProvider>
      </body>
    </html>
  );
}
