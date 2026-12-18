import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/social-metadata";
import { COMPANY_EMAILS } from "@/lib/company-emails";

export const metadata: Metadata = createPageMetadata({
  title: "Contact HIRZEXA — Support, Business & Team Demos",
  description:
    "Contact the HIRZEXA Flow team for Windows app support, team demos, business onboarding, partnerships, or privacy inquiries.",
  path: "/contact",
  eyebrow: "HIRZEXA FLOW / OPEN A CONVERSATION",
  badge: "SUPPORT & TEAM INQUIRIES",
  headline: "Questions about HIRZEXA Flow? Let's talk.",
  summary:
    "Reach our team directly for Windows support, Arabic & bilingual team deployments, partnerships, and inquiries.",
  chips: ["HIRZEXA Flow", "Windows & Teams", COMPANY_EMAILS.general],
  scene: "contact",
  telemetry: "DIRECT SUPPORT & TEAM INQUIRIES",
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}

