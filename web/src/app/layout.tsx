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

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://knitx.in";

const GOOGLE_FONTS_HREF =
  "https://fonts.googleapis.com/css2?family=Anton&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Syne:wght@600;700;800&display=swap";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "KNITX — Heavyweight Indian Streetwear & Privé Editions",
    template: "%s · KNITX",
  },
  description:
    "Numbered Indian streetwear cut to order with zero deadstock. Curated limited-batch drops alongside the heavyweight KNITX CORE wardrobe.",
  openGraph: {
    title: "KNITX — Heavyweight Indian Streetwear & Privé Editions",
    description:
      "Limited-batch drops, one-of-one collector works, and the heavyweight KNITX CORE wardrobe. Account-based waitlist & community access.",
    type: "website",
    locale: "en_IN",
    siteName: "KNITX",
    images: [
      {
        url: "/images/hero-editorial-light.jpg",
        width: 1200,
        height: 630,
        alt: "KNITX Flagship Indian Streetwear",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KNITX — Heavyweight Indian Streetwear & Privé Editions",
    description:
      "Limited-batch drops, one-of-one collector works, and the heavyweight KNITX CORE wardrobe.",
    images: ["/images/hero-editorial-light.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
  colorScheme: "light",
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      name: "KNITX",
      url: SITE_URL,
      description:
        "Indian premium streetwear house — heavyweight KNITX Core essentials and numbered KNITX Privé editions cut to order with zero deadstock.",
    },
    {
      "@type": "WebSite",
      name: "KNITX",
      url: SITE_URL,
      inLanguage: "en-IN",
    },
  ],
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA),
          }}
        />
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
