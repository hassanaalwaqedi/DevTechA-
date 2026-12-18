/**
 * HIRZEXA — Automated Google Meet Provisioning & .ics Location Verification
 * Self-contained synthetic test suite (zero real candidate/intern data).
 *
 * Run: node --conditions=react-server scripts/verify-interviews-gcal.mjs
 */
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const repoRoot = process.cwd();
const sandboxDir = await mkdtemp(join(tmpdir(), "hirzexa-gcal-test-"));

process.env.HIRZEXA_ALLOW_LOCAL_FALLBACK = "true";
process.env.GOOGLE_CALENDAR_CLIENT_ID = "test-gcal-client-id.apps.googleusercontent.com";
process.env.GOOGLE_CALENDAR_CLIENT_SECRET = "GOCSPX-test-secret-for-local-suite";
process.env.GOOGLE_CALENDAR_TOKEN_ENCRYPTION_KEY = "0123456789abcdef0123456789abcdef0123456789abcdef";
delete process.env.NEXT_PUBLIC_SUPABASE_URL;
delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.RESEND_API_KEY;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return { url: "data:text/javascript,", shortCircuit: true };
    }
    if (
      specifier === "next/headers" ||
      specifier === "next/navigation" ||
      specifier === "next/server"
    ) {
      return nextResolve(`${specifier}.js`, context);
    }
    if (specifier.startsWith("@/")) {
      const rel = specifier.slice(2);
      const candidates = [
        resolve(repoRoot, `${rel}.ts`),
        resolve(repoRoot, `${rel}.tsx`),
        resolve(repoRoot, rel, "index.ts"),
      ];
      for (const c of candidates) {
        if (existsSync(c)) {
          return nextResolve(pathToFileURL(c).href, context);
        }
      }
    }
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      if (context.parentURL?.startsWith("file://")) {
        const parentDir = resolve(
          new URL(".", context.parentURL).pathname.replace(/^\/([A-Za-z]:)/, "$1")
        );
        const base = resolve(parentDir, specifier);
        for (const ext of [".ts", ".tsx", "/index.ts"]) {
          if (existsSync(`${base}${ext}`)) {
            return nextResolve(pathToFileURL(`${base}${ext}`).href, context);
          }
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

await mkdir(join(sandboxDir, ".data", "intelligence"), { recursive: true });
process.chdir(sandboxDir);

const { generateInterviewIcs, buildInterviewCalendarLinks } = await import(
  pathToFileURL(resolve(repoRoot, "lib/interviews/ics.ts")).href
);
const {
  createGoogleMeetInterviewEvent,
  exchangeGoogleOAuthCodeAndStore,
  setGoogleCalendarFetchForTest,
  setGoogleCalendarPollDelayForTest,
} = await import(pathToFileURL(resolve(repoRoot, "lib/integrations/google-calendar.ts")).href);
const { getExternalCalendarAdapterStatus, syncExternalCalendarEvent } = await import(
  pathToFileURL(resolve(repoRoot, "lib/interviews/calendar-adapter.ts")).href
);

try {
  // 1. Assert .ics NEVER puts plain text into LOCATION for online interviews
  const manageUrl = "https://hirzexa.com/interview/schedule/synthetic-token-abc";
  const baseAppt = {
    id: "apt-test-001",
    invitationId: "inv-test-001",
    applicationId: null,
    applicationReferenceId: "HRZ-2026-TEST01",
    candidateName: "Test Candidate",
    candidateEmail: "candidate.test@example.com",
    positionTitle: "AI Engineering Intern",
    interviewStage: "Initial HR Screening",
    interviewType: "initial_hr_screening",
    interviewFormat: "online_video",
    durationMinutes: 20,
    interviewerEmployeeId: "emp-test-001",
    interviewerName: "Test Interviewer",
    interviewerEmail: "interviewer.test@example.com",
    scheduledStartUtc: "2026-12-20T10:00:00.000Z",
    scheduledEndUtc: "2026-12-20T10:20:00.000Z",
    candidateTimezone: "UTC",
    interviewerTimezone: "UTC",
    meetingUrl: null,
    locationDetails: null,
    status: "confirmed",
    outcome: "pending",
    outcomeNotes: "",
    rescheduleCount: 0,
    canceledAt: null,
    cancelReason: null,
    createdAt: "2026-12-18T00:00:00.000Z",
    updatedAt: "2026-12-18T00:00:00.000Z",
  };

  const icsWithoutMeet = generateInterviewIcs(baseAppt, "REQUEST", { manageUrl });
  assert.ok(
    !icsWithoutMeet.includes("details provided by HIRZEXA Talent Acquisition"),
    "ICS LOCATION must never include plain prose that triggers Google Maps geocoding"
  );
  assert.ok(
    icsWithoutMeet.includes(`LOCATION:${manageUrl}`),
    "ICS LOCATION must fall back to canonical HTTPS manageUrl when meetingUrl is null"
  );
  assert.ok(icsWithoutMeet.includes(`URL:${manageUrl}`), "ICS must emit URL property");
  console.log("PASS [1/4]: ICS omits plain-text LOCATION & prevents Google Maps geocoding");

  // 2. Assert .ics + calendarLinks use verified Meet URL cleanly
  const meetUrl = "https://meet.google.com/abc-defg-hij";
  const apptWithMeet = { ...baseAppt, meetingUrl: meetUrl };
  const icsWithMeet = generateInterviewIcs(apptWithMeet, "REQUEST", { manageUrl });
  assert.ok(icsWithMeet.includes(`LOCATION:${meetUrl}`));
  assert.ok(icsWithMeet.includes(`URL:${meetUrl}`));
  const linksWithMeet = buildInterviewCalendarLinks(apptWithMeet, { manageUrl });
  assert.ok(linksWithMeet.googleUrl.includes(encodeURIComponent(meetUrl)));
  assert.ok(linksWithMeet.outlookUrl.includes(encodeURIComponent(meetUrl)));
  console.log("PASS [2/4]: ICS & Google/Outlook links embed verified Google Meet URL");

  // 3. Mock Google Calendar API (token exchange, pending -> success conference polling, PATCH, DELETE)
  const calls = [];
  let pollCount = 0;
  setGoogleCalendarPollDelayForTest(0);
  setGoogleCalendarFetchForTest(async (url, init = {}) => {
    const u = String(url);
    const method = (init.method || "GET").toUpperCase();
    const parsedBody = init.body && typeof init.body === "string" && init.body.startsWith("{")
      ? JSON.parse(init.body)
      : null;
    calls.push({ u, method, body: parsedBody });

    if (u.startsWith("https://oauth2.googleapis.com/token")) {
      return new Response(
        JSON.stringify({
          access_token: "ya29.mock-access-token",
          refresh_token: "1//mock-refresh-token",
          expires_in: 3600,
          scope: "https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/userinfo.email",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (u.startsWith("https://www.googleapis.com/oauth2/v2/userinfo")) {
      return new Response(
        JSON.stringify({ email: "interviewer.test@example.com" }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (u.includes("/calendars/") && u.includes("/events?") && method === "POST") {
      return new Response(
        JSON.stringify({
          id: "gcal_evt_12345",
          htmlLink: "https://calendar.google.com/event?eid=mock123",
          conferenceData: {
            createRequest: {
              requestId: parsedBody?.conferenceData?.createRequest?.requestId,
              status: { statusCode: "pending" },
            },
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (u.includes("/calendars/") && u.includes("/events/gcal_evt_12345") && method === "GET") {
      pollCount += 1;
      return new Response(
        JSON.stringify({
          id: "gcal_evt_12345",
          htmlLink: "https://calendar.google.com/event?eid=mock123",
          hangoutLink: meetUrl,
          conferenceData: {
            createRequest: { status: { statusCode: "success" } },
            entryPoints: [{ entryPointType: "video", uri: meetUrl }],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (u.includes("/calendars/") && u.includes("/events/gcal_evt_12345") && method === "PATCH") {
      return new Response(
        JSON.stringify({
          id: "gcal_evt_12345",
          hangoutLink: meetUrl,
          conferenceData: {
            entryPoints: [{ entryPointType: "video", uri: meetUrl }],
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }

    if (u.includes("/calendars/") && u.includes("/events/gcal_evt_12345") && method === "DELETE") {
      return new Response(null, { status: 204 });
    }

    return new Response(JSON.stringify({ error: { message: `Unhandled mock URL: ${method} ${u}` } }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  });

  const stored = await exchangeGoogleOAuthCodeAndStore({
    code: "mock-auth-code",
    actor: { id: "00000000-0000-4000-8000-000000000001", email: "admin@example.com", roleKey: "super_admin" },
  });
  assert.equal(stored.ok, true, "Mock OAuth connection should succeed");

  const adapterStatus = await getExternalCalendarAdapterStatus();
  assert.equal(adapterStatus.configured, true);
  assert.equal(adapterStatus.connected, true);
  assert.equal(adapterStatus.connectedEmail, "interviewer.test@example.com");

  const meetRes = await createGoogleMeetInterviewEvent({
    appointmentId: baseAppt.id,
    applicationReferenceId: baseAppt.applicationReferenceId,
    candidateName: baseAppt.candidateName,
    candidateEmail: baseAppt.candidateEmail,
    interviewerName: baseAppt.interviewerName,
    interviewerEmail: baseAppt.interviewerEmail,
    positionTitle: baseAppt.positionTitle,
    interviewTypeLabel: "Initial HR Screening",
    summary: "HIRZEXA Interview — Test Candidate",
    startUtc: baseAppt.scheduledStartUtc,
    endUtc: baseAppt.scheduledEndUtc,
    timeZone: "UTC",
    createMeetConference: true,
  });

  assert.equal(meetRes.ok, true);
  assert.equal(meetRes.eventId, "gcal_evt_12345");
  assert.equal(meetRes.meetUrl, meetUrl);
  assert.ok(pollCount >= 1, "Should poll pending conferenceData until verified URL arrives");
  const createCall = calls.find((c) => c.method === "POST" && c.u.includes("/events?"));
  assert.ok(createCall?.u.includes("conferenceDataVersion=1"));
  assert.ok(createCall?.u.includes("sendUpdates=none"));
  assert.equal(createCall?.body?.conferenceData?.createRequest?.conferenceSolutionKey?.type, "hangoutsMeet");
  console.log("PASS [3/4]: createGoogleMeetInterviewEvent sends hangoutsMeet & polls pending -> verified Meet URL");

  // 4. Verify syncExternalCalendarEvent create / update / cancel lifecycle
  const syncCreate = await syncExternalCalendarEvent({
    action: "create",
    appointmentId: "apt-test-002",
    applicationReferenceId: "HRZ-2026-TEST02",
    interviewerEmployeeId: "emp-test-001",
    candidateName: baseAppt.candidateName,
    candidateEmail: baseAppt.candidateEmail,
    interviewerName: baseAppt.interviewerName,
    interviewerEmail: baseAppt.interviewerEmail,
    positionTitle: baseAppt.positionTitle,
    summary: "HIRZEXA Interview Sync Test",
    startUtc: baseAppt.scheduledStartUtc,
    endUtc: baseAppt.scheduledEndUtc,
    attendees: [baseAppt.candidateEmail, baseAppt.interviewerEmail],
    createMeetConference: true,
  });
  assert.equal(syncCreate.synced, true);
  assert.equal(syncCreate.provider, "google_calendar");
  assert.equal(syncCreate.meetingUrl, meetUrl);

  const syncUpdate = await syncExternalCalendarEvent({
    action: "update",
    existingEventId: syncCreate.eventId,
    interviewerEmployeeId: "emp-test-001",
    summary: "HIRZEXA Interview Sync Test",
    startUtc: "2026-12-21T11:00:00.000Z",
    endUtc: "2026-12-21T11:20:00.000Z",
    attendees: [baseAppt.candidateEmail, baseAppt.interviewerEmail],
  });
  assert.equal(syncUpdate.synced, true);
  assert.equal(syncUpdate.meetingUrl, meetUrl);

  const syncCancel = await syncExternalCalendarEvent({
    action: "cancel",
    existingEventId: syncCreate.eventId,
    interviewerEmployeeId: "emp-test-001",
    summary: "",
    startUtc: "2026-12-21T11:00:00.000Z",
    endUtc: "2026-12-21T11:20:00.000Z",
    attendees: [],
  });
  assert.equal(syncCancel.synced, true);
  console.log("PASS [4/4]: syncExternalCalendarEvent handles create, reschedule update, and cancel");

  console.log("\nALL 4 GOOGLE MEET & ICS VERIFICATION CHECKS PASSED.");
} finally {
  setGoogleCalendarFetchForTest(null);
  setGoogleCalendarPollDelayForTest(null);
  process.chdir(repoRoot);
  await rm(sandboxDir, { recursive: true, force: true });
}
