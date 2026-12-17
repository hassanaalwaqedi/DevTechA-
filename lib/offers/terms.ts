import { formatDurationLabel, formatLongDate } from "@/lib/certificates/generator";
import type { CompensationType, OfferClause, WorkMode } from "./types";

export const OFFER_TERMS_VERSION = "2026.1";

export function formatCompensationLabel(
  compensationType: CompensationType,
  note?: string | null
): string {
  if (compensationType === "unpaid") {
    return "Unpaid Educational Internship (No monetary salary or stipend)";
  }
  if (compensationType === "stipend") {
    return note ? `Stipend Internship — ${note}` : "Monthly Stipend Internship";
  }
  return note ? `Paid Internship — ${note}` : "Paid Internship";
}

export function formatWorkModeLabel(mode: WorkMode): string {
  switch (mode) {
    case "remote":
      return "Remote";
    case "hybrid":
      return "Hybrid";
    case "onsite":
      return "On-site";
  }
}

export function buildOfferTermsClauses(params: {
  internFullName: string;
  department: string;
  positionTitle: string;
  startDate: string;
  endDate: string;
  durationDays: number;
  workMode: WorkMode;
  weeklyHours: number;
  compensationType: CompensationType;
  compensationNote?: string | null;
  supervisorName?: string | null;
}): OfferClause[] {
  const durationLabel = formatDurationLabel(params.durationDays);
  const startLabel = formatLongDate(params.startDate);
  const endLabel = formatLongDate(params.endDate);

  const compensationClause =
    params.compensationType === "unpaid"
      ? `This position is explicitly offered and accepted as an Unpaid Internship under the HIRZEXA Global Internship Program. No salary, hourly wages, or monetary compensation are payable during the internship term. The primary benefit of this program is structured mentorship, practical engineering/operational exposure, project supervision, and academic or professional experience documentation.`
      : params.compensationType === "stipend"
      ? `This internship includes a structured educational stipend (${params.compensationNote || "as communicated in writing by HIRZEXA"}) rather than salaried employment.`
      : `Compensation for this internship follows the written schedule confirmed by HIRZEXA (${params.compensationNote || "as specified in the approved offer schedule"}).`;

  return [
    {
      number: "1",
      title: "Program Appointment & Educational Scope",
      body: `HIRZEXA appoints ${params.internFullName} to the Global Internship Program as ${params.positionTitle} within the ${params.department} department from ${startLabel} through ${endLabel} (${durationLabel}). Participation is educational and project-based and does not constitute permanent employment or a guarantee of subsequent full-time hiring.`,
    },
    {
      number: "2",
      title: "Compensation Classification",
      body: compensationClause,
    },
    {
      number: "3",
      title: "Schedule, Work Mode & Supervision",
      body: `The internship operates on a ${formatWorkModeLabel(params.workMode).toLowerCase()} schedule of approximately ${params.weeklyHours} hours per week under the guidance of ${params.supervisorName || "an assigned HIRZEXA mentor"}. Either party may conclude the internship early with reasonable written notice.`,
    },
    {
      number: "4",
      title: "Confidentiality & Non-Disclosure (NDA)",
      body: `During and after the internship, the Intern shall keep strictly confidential all non-public HIRZEXA source code, system architecture, AI models, prompts, datasets, internal tools, operational workflows, customer information, and business plans, and shall not disclose, copy, or repurpose them outside authorized HIRZEXA work.`,
    },
    {
      number: "5",
      title: "Intellectual Property Assignment",
      body: `All software code, designs, documentation, research, and deliverables created by the Intern within the scope of HIRZEXA internship assignments remain the exclusive intellectual property of HIRZEXA. Upon approval, the Intern may describe non-confidential high-level project contributions in a CV, academic report, or professional portfolio.`,
    },
    {
      number: "6",
      title: "Completion Criteria & Official Documentation",
      body: `Issuance of a Certificate of Internship Completion requires verified start and end dates, supervisor confirmation, completion of assigned deliverables, and a passing final evaluation score (minimum 70/100). If the Intern is enrolled at a university, HIRZEXA will cooperate with the designated University Coordinator to verify participation and dates. HIRZEXA certificates are corporate records and do not imply government or university accreditation unless separately granted by the institution.`,
    },
  ];
}
