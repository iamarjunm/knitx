import type { Metadata } from "next";
import { getActiveDrop, getDropProducts } from "@/sanity/lib/fetchers";
import FlagshipPriveClient from "@/components/flagship/FlagshipPriveClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "KNITX PRIVÉ — Exclusive Drops & Private Salon",
  description:
    "Exclusive numbered drops, 1-of-1 collector works, and private atelier releases from KNITX PRIVÉ.",
};

export default async function PrivePage() {
  const [drop, products] = await Promise.all([
    getActiveDrop(),
    getDropProducts(),
  ]);

  return <FlagshipPriveClient drop={drop} products={products} />;
}
