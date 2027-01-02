import { FlowButton, WindowsDownloadButton } from "./primitives";
import { EnglishHeroScene } from "./english-hero-scene";

export function EnglishHero() {
  return (
    <section className="flow-ar-hero flow-en-hero" aria-label="HIRZEXA Flow voice dictation">
      <div className="flow-ar-hero-grid">
        <div className="flow-ar-hero-text">
          <p className="flow-eyebrow flow-ar-hero-eyebrow">
            INSTANT VOICE DICTATION · BOT-FREE MEETING NOTETAKER
          </p>
          <h1>
            Speak naturally.
            <br />
            <em>Write effortlessly.</em>
          </h1>
          <p className="flow-ar-hero-copy">
            Hold <span className="flow-nowrap">Ctrl + Win</span> and speak. Flow types clean
            text directly into Word, email, and WhatsApp — and summarizes your meetings too.
          </p>
          <div className="flow-ar-hero-actions">
            <WindowsDownloadButton ar={false} label="Download free for Windows" />
            <FlowButton href="/features" secondary>
              Explore all features
            </FlowButton>
          </div>
          <p className="flow-platform-note flow-ar-hero-note">
            Free weekly allowance · Windows 10 &amp; 11
          </p>
        </div>

        <div className="flow-ar-hero-stage">
          <EnglishHeroScene />
        </div>
      </div>
    </section>
  );
}
