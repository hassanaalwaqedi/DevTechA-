export interface EnglishHeroWordCue {
  /** Spoken token rendered in the top area of the blush panel */
  text: string;
  /** Time (seconds) when the word appears in the 11s silent loop */
  silentAt: number;
  /** Time (seconds) when the word appears during real audio playback */
  audioAt: number;
  /** Marks tokens belonging to the self-correction span struck out at 5.9s */
  struck?: boolean;
}

export interface EnglishHeroAudioCues {
  keysPressAt: number;
  keysReleaseAt: number;
  strikeAt: number;
  resultLinesAt: readonly [number, number, number];
  endAt: number;
}

export interface EnglishHeroSceneConfig {
  /**
   * DRAFT EXAMPLE — replace spokenWords, resultLines, audioCues, and audioUrl
   * with a verified real HIRZEXA Flow recording/output if desired before publishing.
   */
  isDraftExample: boolean;
  spokenLabel: string;
  documentTitle: string;
  spokenWords: readonly EnglishHeroWordCue[];
  resultLines: readonly [string, string, string];
  statuses: {
    idle: string;
    speaking: string;
    release: string;
    ready: string;
  };
  accessibleDescription: string;
  /**
   * Optional path/URL to a real audio recording (loaded lazily ONLY after click).
   * Keep null until a real recording is supplied so the sound button is not rendered.
   */
  audioUrl: string | null;
  audioCues: EnglishHeroAudioCues;
}

const SILENT_WORD_START_S = 1.4;
const SILENT_WORD_STEP_S = 0.25;

function word(
  text: string,
  index: number,
  options?: { struck?: boolean; audioAt?: number }
): EnglishHeroWordCue {
  const silentAt = Number((SILENT_WORD_START_S + index * SILENT_WORD_STEP_S).toFixed(2));
  return {
    text,
    silentAt,
    audioAt: options?.audioAt ?? silentAt,
    ...(options?.struck ? { struck: true } : {}),
  };
}

export const ENGLISH_HERO_CONFIG: EnglishHeroSceneConfig = {
  isDraftExample: true,
  spokenLabel: "What you say",
  documentTitle: "New message in Word",
  spokenWords: [
    word("Hey", 0),
    word("Alex,", 1),
    word("tomorrow's", 2),
    word("meeting", 3),
    word("is", 4),
    word("at", 5),
    word("ten…", 6, { struck: true }),
    word("no", 7, { struck: true }),
    word("no", 8, { struck: true }),
    word("eleven,", 9),
    word("and", 10),
    word("don't", 11),
    word("forget", 12),
    word("to", 13),
    word("send", 14),
    word("me", 15),
    word("the", 16),
    word("report", 17),
  ],
  resultLines: [
    "Hey Alex,",
    "Tomorrow's meeting is at 11.",
    "And don't forget to send me the report.",
  ],
  statuses: {
    idle: "Hold keys and speak",
    speaking: "Speak naturally",
    release: "Release to insert",
    ready: "Ready at your cursor",
  },
  accessibleDescription:
    "Animated demonstration of HIRZEXA Flow voice dictation: hold Ctrl + Win and speak naturally with a self-correction ('Hey Alex, tomorrow's meeting is at ten… no no eleven, and don't forget to send me the report'), release, and Flow inserts clean formatted text in Word: Hey Alex, Tomorrow's meeting is at 11. And don't forget to send me the report.",
  audioUrl: null,
  audioCues: {
    keysPressAt: 0.35,
    keysReleaseAt: 5.5,
    strikeAt: 5.7,
    resultLinesAt: [6.2, 6.5, 6.9],
    endAt: 9.8,
  },
};
