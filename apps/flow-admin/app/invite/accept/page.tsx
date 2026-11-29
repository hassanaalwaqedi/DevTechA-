import type { Metadata } from "next";
import { InvitationAcceptFlow } from "@/components/pages/invitation-accept";

export const metadata: Metadata = {
  title: "Accept Invitation",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <InvitationAcceptFlow />;
}
