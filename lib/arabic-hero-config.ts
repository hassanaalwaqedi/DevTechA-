export interface HeroWordCue {
  /** Spoken token rendered in the top area of the blush panel */
  text: string;
  /** Time (seconds) when the word appears in the 11s silent loop */
  silentAt: number;
  /** Time (seconds) when the word appears during real audio playback */
  audioAt: number;
  /** Marks tokens belonging to the self-correction span struck out at 5.9s */
  struck?: boolean;
  /** Isolate Latin tokens in LTR order inside Arabic prose */
  ltr?: boolean;
}

export interface ArabicHeroAudioCues {
  /** Seconds from audio start when keys press and capsule widens */
  keysPressAt: number;
  /** Seconds from audio start when keys release and wave flattens */
  keysReleaseAt: number;
  /** Seconds from audio start when self-correction words turn rose & strike out */
  strikeAt: number;
  /** Seconds from audio start when the 3 result lines reveal (0.5s each) */
  resultLinesAt: readonly [number, number, number];
  /** Seconds from audio start when single audio playthrough returns to the silent loop */
  endAt: number;
}

export interface ArabicHeroSceneConfig {
  /**
   * DRAFT EXAMPLE — not yet a verified real HIRZEXA Flow recording/output.
   * Replace spokenWords, resultLines, audioCues, and audioUrl with Hassan's
   * real recorded Flow output before publishing to production.
   */
  isDraftExample: boolean;
  spokenLabel: string;
  documentTitlePrefix: string;
  documentTitleApp: string;
  spokenWords: readonly HeroWordCue[];
  resultLines: readonly [string, string, string];
  accessibleDescription: string;
  /**
   * Optional path/URL to a real audio recording (loaded lazily ONLY after user clicks
   * "اسمعها بالصوت"). Keep null until Hassan supplies a real recording so the sound
   * button is not rendered.
   */
  audioUrl: string | null;
  audioCues: ArabicHeroAudioCues;
}

const SILENT_WORD_START_S = 1.4;
const SILENT_WORD_STEP_S = 0.27;

function word(
  text: string,
  index: number,
  options?: { struck?: boolean; ltr?: boolean; audioAt?: number }
): HeroWordCue {
  const silentAt = Number((SILENT_WORD_START_S + index * SILENT_WORD_STEP_S).toFixed(2));
  return {
    text,
    silentAt,
    audioAt: options?.audioAt ?? silentAt,
    ...(options?.struck ? { struck: true } : {}),
    ...(options?.ltr ? { ltr: true } : {}),
  };
}

export const ARABIC_HERO_CONFIG: ArabicHeroSceneConfig = {
  isDraftExample: true,
  spokenLabel: "ما تقوله",
  documentTitlePrefix: "رسالة جديدة في",
  documentTitleApp: "Word",
  spokenWords: [
    word("هلا", 0),
    word("محمد،", 1),
    word("الاجتماع", 2),
    word("بكرة", 3),
    word("الساعة", 4),
    word("عشرة…", 5, { struck: true }),
    word("لا", 6, { struck: true }),
    word("لا", 7, { struck: true }),
    word("إحدعش،", 8),
    word("ولا", 9),
    word("تنسى", 10),
    word("ترسل", 11),
    word("لي", 12),
    word("الـ", 13),
    word("report", 14, { ltr: true }),
  ],
  resultLines: [
    "هلا محمد،",
    "الاجتماع بكرة الساعة 11.",
    "ولا تنسى ترسل لي الـ report.",
  ],
  accessibleDescription:
    "عرض متحرك يوضّح الإملاء الصوتي في HIRZEXA Flow: عند الضغط مع الاستمرار على Ctrl + Win والتحدث باللهجة العربية مع تصحيح ذاتي «هلا محمد، الاجتماع بكرة الساعة عشرة… لا لا إحدعش، ولا تنسى ترسل لي الـ report»، يحذف Flow التردد ويكتب النص مرتبًا في Word: هلا محمد، الاجتماع بكرة الساعة 11. ولا تنسى ترسل لي الـ report.",
  audioUrl: null,
  audioCues: {
    keysPressAt: 0.35,
    keysReleaseAt: 5.5,
    strikeAt: 5.7,
    resultLinesAt: [6.2, 6.5, 6.9],
    endAt: 9.8,
  },
};
