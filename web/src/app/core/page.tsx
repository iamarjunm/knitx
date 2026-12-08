import type { Metadata } from "next";
import { getActiveDrop, getCoreGarments } from "@/sanity/lib/fetchers";
import FlagshipCoreClient from "@/components/flagship/FlagshipCoreClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "KNITX CORE — Heavyweight Essential Wardrobe",
  description:
    "Heavyweight 400–460 GSM hoodies, sweatshirts, and joggers in curated mineral colorways crafted in India with subtle signature KNITX branding.",
};

export default async function CorePage() {
  const [drop, garments] = await Promise.all([
    getActiveDrop(),
    getCoreGarments(),
  ]);

  return <FlagshipCoreClient drop={drop} initialGarments={garments} />;
}
