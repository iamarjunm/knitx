import type { Metadata } from "next";
import { getActiveDrop, getVoteCandidates } from "@/sanity/lib/fetchers";
import FlagshipProfileClient from "@/components/flagship/FlagshipProfileClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Account · KNITX",
  description:
    "Manage your KNITX account, waitlist & Privé access, orders, votes, creator submissions, shipping details, and security settings.",
};

export default async function AccountPage() {
  const [drop, candidates] = await Promise.all([
    getActiveDrop(),
    getVoteCandidates(),
  ]);

  return <FlagshipProfileClient drop={drop} allCandidates={candidates} />;
}
