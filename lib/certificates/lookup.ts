import "server-only";
import { createPrivilegedOrServerSupabaseClient } from "@/lib/supabase/service-role";
import { isSupabaseConfigured } from "@/lib/supabase/server";
import { isLocalFallbackAllowed, readLocalCollection } from "@/lib/intelligence/store";
import { normalizeDepartmentForDocument } from "@/lib/offers/validation";
import type { InternCandidateMatch, InternLookupResult } from "./types";

function normalizeName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function parseCompetenciesFromText(raw: string | null | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;\n|]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2 && s.length <= 48)
    .slice(0, 8);
}

interface LocalEvaluationFixture {
  id: string;
  employee_id?: string | null;
  application_id?: string | null;
  intern_full_name: string;
  intern_email?: string | null;
  department?: string | null;
  position_title?: string | null;
  supervisor_name?: string | null;
  supervisor_confirmed?: boolean;
  evaluation_score?: number | null;
  competencies?: string[];
  final_project_title?: string | null;
  project_submitted?: boolean;
  project_required?: boolean;
}

interface LocalEmployeeFixture {
  id: string;
  full_name?: string;
  fullName?: string;
  email?: string | null;
  department?: string | null;
  job_title?: string | null;
  jobTitle?: string | null;
  role_key?: string;
  roleKey?: string;
}

interface LocalApplicationFixture {
  id: string;
  full_name?: string;
  email?: string | null;
  technologies?: string | null;
  current_role?: string | null;
  job_title?: string | null;
  department?: string | null;
  jobs?: { title?: string | null; department?: string | null; skills?: string[] | null } | null;
}

interface LocalOfferLookupRow {
  id: string;
  application_id?: string | null;
  applicationId?: string | null;
  intern_full_name?: string;
  internFullName?: string;
  intern_email?: string | null;
  internEmail?: string | null;
  department?: string | null;
  position_title?: string | null;
  positionTitle?: string | null;
  supervisor_name?: string | null;
  supervisorName?: string | null;
  status?: string;
}

/**
 * Searches existing HIRZEXA intern evaluations, employees, and recruitment
 * applications by intern full name. Never silently guesses when duplicate
 * profiles share the same name.
 */
export async function lookupInternCandidates(
  internFullName: string,
  selectedCandidateKey?: string | null
): Promise<InternLookupResult> {
  const query = internFullName.trim();
  const normalizedQuery = normalizeName(query);
  if (!normalizedQuery) {
    return { query, status: "not_found", selected: null, candidates: [] };
  }

  const collected: InternCandidateMatch[] = [];

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createPrivilegedOrServerSupabaseClient();

      // 1. Structured intern evaluations (highest fidelity: score, supervisor, project, competencies)
      const { data: evalRows } = await supabase
        .from("intern_evaluations")
        .select("*")
        .ilike("intern_full_name", `%${query}%`)
        .limit(15);

      for (const row of (evalRows || []) as LocalEvaluationFixture[]) {
        const name = (row.intern_full_name || "").trim();
        if (!name) continue;
        collected.push({
          candidateKey: `evaluation:${row.id}`,
          sourceType: "evaluation",
          sourceId: row.id,
          internId: row.employee_id || row.application_id || null,
          fullName: name,
          email: row.intern_email || null,
          department: row.department || null,
          position: row.position_title || null,
          supervisor: row.supervisor_name || null,
          supervisorConfirmed: Boolean(row.supervisor_confirmed),
          evaluationScore:
            typeof row.evaluation_score === "number" ? Number(row.evaluation_score) : null,
          competencies: Array.isArray(row.competencies) ? row.competencies.filter(Boolean) : [],
          finalProject: row.final_project_title || null,
          projectSubmitted: Boolean(row.project_submitted || row.final_project_title),
          projectRequired: Boolean(row.project_required),
          matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
        });
      }

      // 2. Signed internship offers (verified onboarding terms, department, position, supervisor)
      const { data: offerRows } = await supabase
        .from("internship_offers")
        .select("id, application_id, intern_full_name, intern_email, department, position_title, supervisor_name, status")
        .ilike("intern_full_name", `%${query}%`)
        .eq("status", "signed")
        .limit(15);

      for (const offer of (offerRows || []) as LocalOfferLookupRow[]) {
        const name = (offer.intern_full_name || "").trim();
        if (!name) continue;
        collected.push({
          candidateKey: `offer:${offer.id}`,
          sourceType: "application",
          sourceId: offer.application_id || offer.id,
          internId: offer.application_id || offer.id,
          fullName: name,
          email: offer.intern_email || null,
          department: offer.department ? normalizeDepartmentForDocument(offer.department) : null,
          position: offer.position_title || null,
          supervisor: offer.supervisor_name || null,
          supervisorConfirmed: Boolean(offer.supervisor_name),
          evaluationScore: null,
          competencies: [],
          finalProject: null,
          projectSubmitted: false,
          projectRequired: false,
          matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
        });
      }

      // 3. Existing employees directory
      const { data: empRows } = await supabase
        .from("employees")
        .select("id, full_name, email, job_title, department, role_key")
        .ilike("full_name", `%${query}%`)
        .limit(15);

      for (const emp of (empRows || []) as LocalEmployeeFixture[]) {
        const name = (emp.full_name || "").trim();
        if (!name) continue;
        collected.push({
          candidateKey: `employee:${emp.id}`,
          sourceType: "employee",
          sourceId: emp.id,
          internId: emp.id,
          fullName: name,
          email: emp.email || null,
          department: emp.department || null,
          position: emp.job_title || null,
          supervisor: null,
          supervisorConfirmed: false,
          evaluationScore: null,
          competencies: [],
          finalProject: null,
          projectSubmitted: false,
          projectRequired: false,
          matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
        });
      }

      // 3. Recruitment applications + joined job department/title
      const { data: appRows } = await supabase
        .from("job_applications")
        .select("id, full_name, email, technologies, current_role, jobs(title, department, skills)")
        .ilike("full_name", `%${query}%`)
        .limit(15);

      for (const app of (appRows || []) as LocalApplicationFixture[]) {
        const name = (app.full_name || "").trim();
        if (!name) continue;
        const jobRel = Array.isArray(app.jobs) ? app.jobs[0] : app.jobs;
        collected.push({
          candidateKey: `application:${app.id}`,
          sourceType: "application",
          sourceId: app.id,
          internId: app.id,
          fullName: name,
          email: app.email || null,
          department: jobRel?.department || null,
          position: jobRel?.title || app.current_role || null,
          supervisor: null,
          supervisorConfirmed: false,
          evaluationScore: null,
          competencies: parseCompetenciesFromText(app.technologies),
          finalProject: null,
          projectSubmitted: false,
          projectRequired: false,
          matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
        });
      }
    } catch {
      // Gracefully continue if a table is not yet migrated
    }
  }

  if (isLocalFallbackAllowed()) {
    const localEvals = await readLocalCollection<LocalEvaluationFixture>("intern-evaluations");
    for (const row of localEvals) {
      const name = (row.intern_full_name || "").trim();
      if (!name || !normalizeName(name).includes(normalizedQuery)) continue;
      collected.push({
        candidateKey: `evaluation:${row.id}`,
        sourceType: "evaluation",
        sourceId: row.id,
        internId: row.employee_id || row.application_id || null,
        fullName: name,
        email: row.intern_email || null,
        department: row.department || null,
        position: row.position_title || null,
        supervisor: row.supervisor_name || null,
        supervisorConfirmed: Boolean(row.supervisor_confirmed),
        evaluationScore:
          typeof row.evaluation_score === "number" ? Number(row.evaluation_score) : null,
        competencies: Array.isArray(row.competencies) ? row.competencies.filter(Boolean) : [],
        finalProject: row.final_project_title || null,
        projectSubmitted: Boolean(row.project_submitted || row.final_project_title),
        projectRequired: Boolean(row.project_required),
        matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
      });
    }

    const localEmps = await readLocalCollection<LocalEmployeeFixture>("employees");
    for (const emp of localEmps) {
      const name = (emp.full_name || emp.fullName || "").trim();
      if (!name || !normalizeName(name).includes(normalizedQuery)) continue;
      collected.push({
        candidateKey: `employee:${emp.id}`,
        sourceType: "employee",
        sourceId: emp.id,
        internId: emp.id,
        fullName: name,
        email: emp.email || null,
        department: emp.department || null,
        position: emp.job_title || emp.jobTitle || null,
        supervisor: null,
        supervisorConfirmed: false,
        evaluationScore: null,
        competencies: [],
        finalProject: null,
        projectSubmitted: false,
        projectRequired: false,
        matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
      });
    }

    const localOffers = await readLocalCollection<LocalOfferLookupRow>("internship-offers");
    for (const offer of localOffers) {
      if (offer.status !== "signed") continue;
      const name = (offer.internFullName || offer.intern_full_name || "").trim();
      if (!name || !normalizeName(name).includes(normalizedQuery)) continue;
      const appId = offer.applicationId || offer.application_id || offer.id;
      collected.push({
        candidateKey: `offer:${offer.id}`,
        sourceType: "application",
        sourceId: appId,
        internId: appId,
        fullName: name,
        email: offer.internEmail || offer.intern_email || null,
        department: offer.department ? normalizeDepartmentForDocument(offer.department) : null,
        position: offer.positionTitle || offer.position_title || null,
        supervisor: offer.supervisorName || offer.supervisor_name || null,
        supervisorConfirmed: Boolean(offer.supervisorName || offer.supervisor_name),
        evaluationScore: null,
        competencies: [],
        finalProject: null,
        projectSubmitted: false,
        projectRequired: false,
        matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
      });
    }

    const localApps = await readLocalCollection<LocalApplicationFixture>("job-applications");
    for (const app of localApps) {
      const name = (app.full_name || "").trim();
      if (!name || !normalizeName(name).includes(normalizedQuery)) continue;
      collected.push({
        candidateKey: `application:${app.id}`,
        sourceType: "application",
        sourceId: app.id,
        internId: app.id,
        fullName: name,
        email: app.email || null,
        department: app.department || app.jobs?.department || null,
        position: app.job_title || app.jobs?.title || app.current_role || null,
        supervisor: null,
        supervisorConfirmed: false,
        evaluationScore: null,
        competencies: parseCompetenciesFromText(app.technologies),
        finalProject: null,
        projectSubmitted: false,
        projectRequired: false,
        matchConfidence: normalizeName(name) === normalizedQuery ? "exact" : "partial",
      });
    }
  }

  // Merge records belonging to the same verified email (preferring evaluation > employee > application)
  const priority: Record<InternCandidateMatch["sourceType"], number> = {
    evaluation: 3,
    employee: 2,
    application: 1,
  };
  const dedupedByEmail = new Map<string, InternCandidateMatch>();
  const noEmailCandidates: InternCandidateMatch[] = [];

  for (const item of collected.sort((a, b) => priority[b.sourceType] - priority[a.sourceType])) {
    const emailKey = item.email?.trim().toLowerCase();
    if (!emailKey) {
      noEmailCandidates.push(item);
      continue;
    }
    const existing = dedupedByEmail.get(emailKey);
    if (!existing) {
      dedupedByEmail.set(emailKey, { ...item });
    } else {
      // Enrich missing fields from secondary record for the SAME verified email
      if (!existing.department && item.department) existing.department = item.department;
      if (!existing.position && item.position) existing.position = item.position;
      if (!existing.supervisor && item.supervisor) existing.supervisor = item.supervisor;
      if (existing.competencies.length === 0 && item.competencies.length > 0) {
        existing.competencies = item.competencies;
      }
      if (!existing.finalProject && item.finalProject) existing.finalProject = item.finalProject;
    }
  }

  const allCandidates = [...dedupedByEmail.values(), ...noEmailCandidates];

  // Prefer exact name matches if any exist
  const exactMatches = allCandidates.filter((c) => c.matchConfidence === "exact");
  const candidates = exactMatches.length > 0 ? exactMatches : allCandidates;

  if (candidates.length === 0) {
    return { query, status: "not_found", selected: null, candidates: [] };
  }

  if (selectedCandidateKey) {
    const picked = candidates.find((c) => c.candidateKey === selectedCandidateKey) || null;
    if (picked) {
      return { query, status: "matched", selected: picked, candidates };
    }
  }

  if (candidates.length === 1) {
    return { query, status: "matched", selected: candidates[0], candidates };
  }

  // Multiple distinct people match the supplied name -> require explicit admin selection!
  return { query, status: "ambiguous", selected: null, candidates };
}
