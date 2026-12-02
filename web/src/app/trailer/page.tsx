import type { Metadata } from "next";
import { getActiveDrop } from "@/sanity/lib/fetchers";
import FlagshipTrailerClient from "@/components/flagship/FlagshipTrailerClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Campaign Film & Press Kit · KNITX",
  description:
    "Watch the interactive 60fps KNITX Edition 01 campaign film, export 16:9 Cinema or 9:16 Reels masters, and download official KNITX wordmark logos and monogram icons.",
};

export default async function TrailerPage() {
  const drop = await getActiveDrop();

  return <FlagshipTrailerClient drop={drop} />;
}
