import type { Metadata } from "next";
import { getActiveDrop } from "@/sanity/lib/fetchers";
import FlagshipTrailerClient from "@/components/flagship/FlagshipTrailerClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Campaign Studio & Press Kit · KNITX",
  description:
    "Interactive 60fps KNITX Campaign Studio with 5 live cuts across 16:9 Cinema, 9:16 Reels, and 1:1 Square exports plus official KNITX brand assets.",
};

export default async function TrailerPage() {
  const drop = await getActiveDrop();

  return <FlagshipTrailerClient drop={drop} />;
}
