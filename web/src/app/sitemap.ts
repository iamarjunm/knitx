import type { MetadataRoute } from "next";
import { CORE_COLLECTION_GARMENTS } from "@/lib/core-catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") ||
    "https://knitx.in";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/core`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/prive`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/drops`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${siteUrl}/archive`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/atelier`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${siteUrl}/vote`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/submit`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const coreProductRoutes: MetadataRoute.Sitemap = CORE_COLLECTION_GARMENTS.map(
    (garment) => ({
      url: `${siteUrl}/core/${garment._id}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [...staticRoutes, ...coreProductRoutes];
}
