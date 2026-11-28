import "./book.css";
import { DiscoveryBookingSection } from "@/components/booking/DiscoveryBookingSection";
import type { LeadType } from "@/lib/crm-types";
import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";

export const generateMetadata = () => flowMetadata("/book");

export default async function BookDiscoveryPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; track?: string; ref?: string }>;
}) {
  const [locale, resolvedParams] = await Promise.all([getLocale(), searchParams]);
  const arabic = locale === "ar";
  const initialMode: LeadType =
    resolvedParams.mode === "proposal" || resolvedParams.mode === "proposal_request"
      ? "proposal_request"
      : "discovery_call";
  const manageRef =
    typeof resolvedParams.ref === "string" && /^HRZ-[A-Za-z0-9_-]{4,48}$/.test(resolvedParams.ref.trim())
      ? resolvedParams.ref.trim()
      : "";

  return (
    <DiscoveryBookingSection
      arabic={arabic}
      initialMode={initialMode}
      initialTrack={resolvedParams.track || ""}
      manageRef={manageRef}
      standalone
    />
  );
}
