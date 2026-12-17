import type { Metadata } from "next";
import { InternOfferSigningClient } from "@/components/intern-offer-signing-client";
import { getPublicOfferByToken } from "@/lib/offers/service";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Internship Offer & Agreement — HIRZEXA",
  description:
    "Review and electronically sign your official HIRZEXA Global Internship Program agreement.",
  robots: { index: false, follow: false },
};

export default async function PublicInternOfferSigningPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const view = await getPublicOfferByToken(token);

  return <InternOfferSigningClient token={token} initialView={view} />;
}
