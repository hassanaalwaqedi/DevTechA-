import "server-only";
import {
  createGoogleMeetInterviewEvent,
  deleteGoogleCalendarEvent,
  getGoogleCalendarConnectionStatus,
  updateGoogleCalendarEventWindow,
} from "@/lib/integrations/google-calendar";

export interface ExternalCalendarStatus {
  provider: "google_calendar";
  configured: boolean;
  oauthClientConfigured: boolean;
  encryptionKeyConfigured: boolean;
  connected: boolean;
  connectedEmail: string | null;
  calendarId: string;
  redirectUri: string;
  lastVerifiedAt: string | null;
  lastError: string | null;
  message: string;
}

export interface ExternalCalendarEventResult {
  synced: boolean;
  provider?: "google_calendar";
  eventId?: string;
  meetingUrl?: string | null;
  reason?: string;
}

/**
 * Server-side Google Calendar adapter for HIRZEXA Interview Scheduling.
 * Reads encrypted OAuth connection state from `lib/integrations/google-calendar.ts`
 * and creates verified Google Meet conferences without firing premature Google emails.
 */
export async function getGoogleCalendarIntegrationStatus(): Promise<ExternalCalendarStatus> {
  const status = await getGoogleCalendarConnectionStatus();
  const configured = status.oauthClientConfigured && status.encryptionKeyConfigured;

  if (status.connected) {
    return {
      provider: "google_calendar",
      configured,
      oauthClientConfigured: status.oauthClientConfigured,
      encryptionKeyConfigured: status.encryptionKeyConfigured,
      connected: true,
      connectedEmail: status.connectedEmail,
      calendarId: status.calendarId,
      redirectUri: status.redirectUri,
      lastVerifiedAt: status.lastVerifiedAt,
      lastError: status.lastError,
      message: `Connected to ${status.connectedEmail || "Google Calendar"}. Unique Google Meet links are generated automatically when candidates confirm online interviews.`,
    };
  }

  if (configured) {
    return {
      provider: "google_calendar",
      configured: true,
      oauthClientConfigured: status.oauthClientConfigured,
      encryptionKeyConfigured: status.encryptionKeyConfigured,
      connected: false,
      connectedEmail: null,
      calendarId: status.calendarId,
      redirectUri: status.redirectUri,
      lastVerifiedAt: status.lastVerifiedAt,
      lastError: status.lastError,
      message:
        "Google OAuth credentials detected. Connect your company Google Calendar to enable automatic Google Meet links for every booked interview.",
    };
  }

  return {
    provider: "google_calendar",
    configured: false,
    oauthClientConfigured: status.oauthClientConfigured,
    encryptionKeyConfigured: status.encryptionKeyConfigured,
    connected: false,
    connectedEmail: null,
    calendarId: status.calendarId,
    redirectUri: status.redirectUri,
    lastVerifiedAt: status.lastVerifiedAt,
    lastError: status.lastError,
    message:
      "Google Calendar OAuth is not configured yet. Internal scheduling and .ics invites are active; configure Google OAuth env vars to enable automatic Google Meet links.",
  };
}

export const getExternalCalendarAdapterStatus = getGoogleCalendarIntegrationStatus;

export async function syncExternalCalendarEvent(params: {
  action: "create" | "update" | "cancel";
  appointmentId?: string;
  applicationReferenceId?: string;
  interviewerEmployeeId: string;
  interviewerName?: string;
  interviewerEmail?: string;
  candidateName?: string;
  candidateEmail?: string;
  positionTitle?: string;
  interviewTypeLabel?: string;
  summary: string;
  description?: string;
  startUtc: string;
  endUtc: string;
  timeZone?: string;
  attendees: string[];
  existingEventId?: string | null;
  createMeetConference?: boolean;
}): Promise<ExternalCalendarEventResult> {
  if (params.action === "create") {
    const candidateEmail = params.candidateEmail || params.attendees[0] || "";
    const interviewerEmail = params.interviewerEmail || params.attendees[1] || "";
    const res = await createGoogleMeetInterviewEvent({
      appointmentId: params.appointmentId || `apt-${Date.now()}`,
      applicationReferenceId: params.applicationReferenceId || "HRZ-INT",
      candidateName: params.candidateName || candidateEmail || "Candidate",
      candidateEmail,
      interviewerName: params.interviewerName || interviewerEmail || "HIRZEXA Interviewer",
      interviewerEmail,
      positionTitle: params.positionTitle || "HIRZEXA Role",
      interviewTypeLabel: params.interviewTypeLabel || "Interview",
      summary: params.summary,
      description: params.description,
      startUtc: params.startUtc,
      endUtc: params.endUtc,
      timeZone: params.timeZone || "UTC",
      createMeetConference: params.createMeetConference,
    });
    if (!res.ok) {
      return {
        synced: false,
        meetingUrl: null,
        reason: res.error,
      };
    }
    return {
      synced: true,
      provider: "google_calendar",
      eventId: res.eventId,
      meetingUrl: res.meetUrl || null,
    };
  }

  if (params.action === "update") {
    if (!params.existingEventId) {
      return { synced: false, meetingUrl: null, reason: "Missing external calendar event ID." };
    }
    const res = await updateGoogleCalendarEventWindow({
      eventId: params.existingEventId,
      startUtc: params.startUtc,
      endUtc: params.endUtc,
      timeZone: params.timeZone || "UTC",
    });
    return {
      synced: res.ok,
      provider: res.ok ? "google_calendar" : undefined,
      eventId: res.eventId || params.existingEventId,
      meetingUrl: res.meetUrl || null,
      reason: res.error,
    };
  }

  if (!params.existingEventId) {
    return { synced: false, reason: "Missing external calendar event ID." };
  }
  const del = await deleteGoogleCalendarEvent(params.existingEventId);
  return {
    synced: del.ok,
    provider: del.ok ? "google_calendar" : undefined,
    eventId: params.existingEventId,
    reason: del.error,
  };
}
