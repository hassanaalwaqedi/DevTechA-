import { FlowButton, WindowsDownloadButton } from "./primitives";
import { EnglishNotetakerScene } from "./english-notetaker-scene";

export function EnglishNotetakerHero() {
  return (
    <section className="flow-ar-hero flow-en-hero flow-ar-note-hero" aria-label="Bot-free AI meeting notetaker">
      <div className="flow-ar-hero-grid">
        <div className="flow-ar-hero-text">
          <p className="flow-eyebrow flow-ar-hero-eyebrow">
            BOT-FREE AI MEETING NOTETAKER
          </p>
          <h1>
            Be in the meeting.
            <br />
            <em>Leave the notes to us.</em>
          </h1>
          <p className="flow-ar-hero-copy">
            Flow summarizes Zoom, Google Meet, and Microsoft Teams calls in English, Arabic,
            and regional dialects — extracting decisions and action items ready to share with
            your team.
          </p>
          <div className="flow-ar-hero-actions">
            <WindowsDownloadButton ar={false} label="Download free for Windows" />
            <FlowButton href="/compare/ai-meeting-notetakers" secondary>
              Compare vs Fireflies &amp; Otter
            </FlowButton>
          </div>
          <p className="flow-platform-note flow-ar-hero-note">
            Free weekly allowance · Windows 10 &amp; 11
          </p>
        </div>

        <div className="flow-ar-hero-stage">
          <EnglishNotetakerScene />
        </div>
      </div>
    </section>
  );
}
