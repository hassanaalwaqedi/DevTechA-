import type { Metadata } from "next";
import { InviteAcceptPage } from "@/components/pages/invite-accept";

export const metadata: Metadata = {
  title: "Accept Invitation",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <InviteAcceptPage />;
}
