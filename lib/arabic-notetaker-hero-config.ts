export interface NotetakerSpokenLine {
  /** Unique key for React rendering */
  id: string;
  /** Speaker label rendered on the right in RTL */
  speaker: string;
  /** Highlights the "you" speaker label in rose */
  isSelf?: boolean;
  /** Text before the highlighted key phrase */
  prefix: string;
  /** Key phrase that gets a white background + rose text at highlightAt */
  highlight: string;
  /** Optional Latin token inside the highlight to isolate in LTR order */
  ltrToken?: string;
  /** Time (seconds) when this spoken line fades and rises in */
  appearAt: number;
}

export interface NotetakerNoteRow {
  id: string;
  label: string;
  text: string;
  /** Optional Latin token to isolate in LTR order */
  ltrToken?: string;
  /** Time (seconds) when this row reveals right-to-left via clip-path */
  revealAt: number;
}

export interface NotetakerShareOption {
  id: string;
  label: string;
  selected?: boolean;
}

export interface ArabicNotetakerHeroConfig {
  /**
   * DRAFT EXAMPLE — not yet a verified real HIRZEXA Flow meeting summary output.
   * Keep in preview until Hassan confirms/replaces this example with a real meeting result.
   */
  isDraftExample: boolean;
  loopDurationS: number;
  initialTimeS: number;
  topLabelMeeting: string;
  topLabelSlack: string;
  notesWindowTitle: string;
  notesWindowTag: string;
  spokenLines: readonly NotetakerSpokenLine[];
  noteRows: readonly NotetakerNoteRow[];
  participants: readonly { initial: string; tone: "dark" | "rose" | "light" }[];
  participantsCaption: string;
  timerStartMinutes: number;
  timerStartSeconds: number;
  shareButtonLabel: string;
  /**
   * Verified true in backend/desktop code (all 3 live today):
   * - Slack: slack.messages.post (chat.postMessage)
   * - Notion: notion.pages.create
   * - Jira: jira.issues.create
   */
  shareOptions: readonly NotetakerShareOption[];
  sentLabel: string;
  slackCard: {
    title: string;
    decisionLabel: string;
    decisionText: string;
    taskLabel: string;
    taskText: string;
    taskLtrToken?: string;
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

export const ARABIC_NOTETAKER_HERO_CONFIG: ArabicNotetakerHeroConfig = {
  isDraftExample: true,
  loopDurationS: 20.6,
  initialTimeS: 9.0,
  topLabelMeeting: "ما يُقال في الاجتماع",
  topLabelSlack: "قناة الفريق في Slack",
  notesWindowTitle: "اجتماع إطلاق النسخة التجريبية",
  notesWindowTag: "الملاحظات",
  spokenLines: [
    {
      id: "line-1",
      speaker: "المشاركون",
      prefix: "العميل يبغى النسخة التجريبية",
      highlight: "الأسبوع الجاي",
      appearAt: 0.9,
    },
    {
      id: "line-2",
      speaker: "أنت",
      isSelf: true,
      prefix: "خلاص،",
      highlight: "نطلقها يوم الأحد",
      appearAt: 2.5,
    },
    {
      id: "line-3",
      speaker: "المشاركون",
      prefix: "تمام، وأنا",
      highlight: "أراجع الـ contract قبل الخميس",
      ltrToken: "contract",
      appearAt: 4.1,
    },
  ],
  noteRows: [
    {
      id: "summary",
      label: "الملخص",
      text: "العميل يريد النسخة التجريبية الأسبوع القادم.",
      revealAt: 6.8,
    },
    {
      id: "decision",
      label: "القرار",
      text: "الإطلاق يوم الأحد.",
      revealAt: 7.3,
    },
    {
      id: "task",
      label: "المهمة",
      text: "مراجعة الـ contract قبل الخميس.",
      ltrToken: "contract",
      revealAt: 7.8,
    },
  ],
  participants: [
    { initial: "أنت", tone: "dark" },
    { initial: "س", tone: "rose" },
    { initial: "ع", tone: "light" },
  ],
  participantsCaption: "3 أشخاص، بدون بوت",
  timerStartMinutes: 24,
  timerStartSeconds: 31,
  shareButtonLabel: "مشاركة الملخص",
  shareOptions: [
    { id: "slack", label: "Slack", selected: true },
    { id: "notion", label: "Notion" },
    { id: "jira", label: "Jira" },
  ],
  sentLabel: "تم الإرسال",
  slackCard: {
    title: "ملخص اجتماع إطلاق النسخة التجريبية",
    decisionLabel: "القرار:",
    decisionText: "الإطلاق يوم الأحد.",
    taskLabel: "المهمة:",
    taskText: "مراجعة الـ contract قبل الخميس.",
    taskLtrToken: "contract",
    replyText: "س: وصلني، شكرًا",
  },
  statuses: {
    consent: "يبدأ بموافقة المشاركين",
    listening: "يستمع Flow من جهازك",
    ended: "انتهى الاجتماع",
    ready: "الملاحظات جاهزة",
    share: "شاركها مع فريقك",
    delivered: "وصل الملخص للفريق",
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
    "عرض متحرك يوضّح تدوين الاجتماعات في HIRZEXA Flow بدون بوت: يلتقط Flow الحديث بموافقة المشاركين ويحوّله إلى ملاحظات منظمة تتضمن الملخص (العميل يريد النسخة التجريبية الأسبوع القادم)، القرار (الإطلاق يوم الأحد)، والمهمة (مراجعة الـ contract قبل الخميس)، ثم يتيح مشاركة الملخص مع الفريق عبر Slack أو Notion أو Jira.",
};
