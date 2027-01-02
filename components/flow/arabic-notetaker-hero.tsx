import { FlowButton, WindowsDownloadButton } from "./primitives";
import { ArabicNotetakerScene } from "./arabic-notetaker-scene";

export function ArabicNotetakerHero() {
  return (
    <section className="flow-ar-hero flow-ar-note-hero" aria-label="تدوين الاجتماعات بدون بوت">
      <div className="flow-ar-hero-grid">
        <div className="flow-ar-hero-text">
          <p className="flow-eyebrow flow-ar-hero-eyebrow">
            مُدوّن اجتماعات عربي، بدون بوت
          </p>
          <h1>
            ركّز على الاجتماع.
            <br />
            <em>واترك التدوين لنا.</em>
          </h1>
          <p className="flow-ar-hero-copy">
            يلخص <bdi dir="ltr">Flow</bdi> اجتماعات <bdi dir="ltr">Zoom</bdi> و
            <bdi dir="ltr">Google Meet</bdi> و<bdi dir="ltr">Microsoft Teams</bdi>{" "}
            بالعربية ولهجاتها والإنجليزية، ويكتب القرارات والمهام لترسلها إلى فريقك.
          </p>
          <div className="flow-ar-hero-actions">
            <WindowsDownloadButton ar={true} label="تنزيل مجاني لويندوز" />
            <FlowButton href="/ar/compare/ai-meeting-notetakers" secondary>
              <span>
                قارن مع <bdi dir="ltr">Fireflies</bdi> و<bdi dir="ltr">Otter</bdi>
              </span>
            </FlowButton>
          </div>
          <p className="flow-platform-note flow-ar-hero-note">
            مجاني برصيد أسبوعي، لويندوز 10 و11
          </p>
        </div>

        <div className="flow-ar-hero-stage">
          <ArabicNotetakerScene />
        </div>
      </div>
    </section>
  );
}
