export interface EnglishNotetakerSpokenLine {
  id: string;
  speaker: string;
  isSelf?: boolean;
  prefix: string;
  highlight: string;
  appearAt: number;
}

export interface EnglishNotetakerNoteRow {
  id: string;
  label: string;
  text: string;
  revealAt: number;
}

export interface EnglishNotetakerShareOption {
  id: string;
  label: string;
  selected?: boolean;
}

export interface EnglishNotetakerHeroConfig {
  /**
   * DRAFT EXAMPLE — keep in preview until Hassan confirms/replaces with a real meeting result.
   */
  isDraftExample: boolean;
  loopDurationS: number;
  initialTimeS: number;
  topLabelMeeting: string;
  topLabelSlack: string;
  notesWindowTitle: string;
  notesWindowTag: string;
  spokenLines: readonly EnglishNotetakerSpokenLine[];
  noteRows: readonly EnglishNotetakerNoteRow[];
  participants: readonly { initial: string; tone: "dark" | "rose" | "light" }[];
  participantsCaption: string;
  timerStartMinutes: number;
  timerStartSeconds: number;
  shareButtonLabel: string;
  /**
   * All 3 verified live in backend/desktop code:
   * - Slack: slack.messages.post (chat.postMessage)
   * - Notion: notion.pages.create
   * - Jira: jira.issues.create
   */
  shareOptions: readonly EnglishNotetakerShareOption[];
  sentLabel: string;
  slackCard: {
    title: string;
    decisionLabel: string;
    decisionText: string;
    taskLabel: string;
    taskText: string;
    replyText: string;
  };
  statuses: {
    consent: string;
    listening: string;
    ended: string;
    ready: string;
    share: string;
    delivered: string;
  };
  cues: {
    listenStart: number;
    listenEnd: number;
    highlightAt: number;
    shareButtonAt: number;
    pointerEnterAt: number;
    shareClickAt: number;
    pickerAt: number;
    slackSelectAt: number;
    sentAt: number;
    conversationFadeAt: number;
    slackCardAt: number;
    replyAt: number;
    fadeOutAt: number;
  };
  accessibleDescription: string;
}

export const ENGLISH_NOTETAKER_HERO_CONFIG: EnglishNotetakerHeroConfig = {
  isDraftExample: true,
  loopDurationS: 20.6,
  initialTimeS: 9.0,
  topLabelMeeting: "What's said in the meeting",
  topLabelSlack: "Team Slack channel",
  notesWindowTitle: "Beta Launch Meeting",
  notesWindowTag: "Notes",
  spokenLines: [
    {
      id: "en-line-1",
      speaker: "Team",
      prefix: "The client wants the beta release",
      highlight: "next week",
      appearAt: 0.9,
    },
    {
      id: "en-line-2",
      speaker: "You",
      isSelf: true,
      prefix: "Got it,",
      highlight: "we'll launch on Sunday",
      appearAt: 2.5,
    },
    {
      id: "en-line-3",
      speaker: "Team",
      prefix: "Great, and I'll",
      highlight: "review the contract before Thursday",
      appearAt: 4.1,
    },
  ],
  noteRows: [
    {
      id: "summary",
      label: "Summary",
      text: "Client wants the beta release next week.",
      revealAt: 6.8,
    },
    {
      id: "decision",
      label: "Decision",
      text: "Launch on Sunday.",
      revealAt: 7.3,
    },
    {
      id: "task",
      label: "Task",
      text: "Review the contract before Thursday.",
      revealAt: 7.8,
    },
  ],
  participants: [
    { initial: "You", tone: "dark" },
    { initial: "S", tone: "rose" },
    { initial: "A", tone: "light" },
  ],
  participantsCaption: "3 people, no bot",
  timerStartMinutes: 24,
  timerStartSeconds: 31,
  shareButtonLabel: "Share summary",
  shareOptions: [
    { id: "slack", label: "Slack", selected: true },
    { id: "notion", label: "Notion" },
    { id: "jira", label: "Jira" },
  ],
  sentLabel: "Sent",
  slackCard: {
    title: "Beta Launch Meeting Summary",
    decisionLabel: "Decision:",
    decisionText: "Launch on Sunday.",
    taskLabel: "Task:",
    taskText: "Review the contract before Thursday.",
    replyText: "S: Got it, thanks!",
  },
  statuses: {
    consent: "Starts with participant consent",
    listening: "Flow listens from your PC",
    ended: "Meeting ended",
    ready: "Notes ready",
    share: "Share with your team",
    delivered: "Summary sent to team",
  },
  cues: {
    listenStart: 0.4,
    listenEnd: 5.8,
    highlightAt: 6.2,
    shareButtonAt: 10.6,
    pointerEnterAt: 10.9,
    shareClickAt: 11.9,
    pickerAt: 12.1,
    slackSelectAt: 13.2,
    sentAt: 13.8,
    conversationFadeAt: 14.1,
    slackCardAt: 14.4,
    replyAt: 16.4,
    fadeOutAt: 20.0,
  },
  accessibleDescription:
    "Animated demonstration of HIRZEXA Flow bot-free meeting notes: Flow listens from your PC with participant consent, extracts a structured Summary (Client wants the beta release next week), Decision (Launch on Sunday), and Task (Review the contract before Thursday), and lets you share the summary to Slack, Notion, or Jira.",
};
