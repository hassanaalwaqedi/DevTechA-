import { FlowButton, WindowsDownloadButton } from "./primitives";
import { ArabicHeroScene } from "./arabic-hero-scene";

export function ArabicHero() {
  return (
    <section className="flow-ar-hero" aria-label="هيرزيكسا فلو">
      <div className="flow-ar-hero-grid">
        <div className="flow-ar-hero-text">
          <p className="flow-eyebrow flow-ar-hero-eyebrow">
            إملاء صوتي فوري، وتدوين اجتماعات بدون بوت
          </p>
          <h1>
            تحدث بلهجتك.
            <br />
            <em>واكتب باحترافية.</em>
          </h1>
          <p className="flow-ar-hero-copy">
            اضغط <bdi dir="ltr" className="flow-nowrap">Ctrl + Win</bdi> وتكلم. يكتب{" "}
            <bdi dir="ltr">Flow</bdi> كلامك مرتبًا في <bdi dir="ltr">Word</bdi> والبريد
            وواتساب، ويلخص اجتماعاتك بالعربي.
          </p>
          <div className="flow-ar-hero-actions">
            <WindowsDownloadButton ar={true} label="تنزيل مجاني لويندوز" />
            <FlowButton href="/ar/features" secondary>
              استعرض جميع الميزات
            </FlowButton>
          </div>
          <p className="flow-platform-note flow-ar-hero-note">
            مجاني برصيد أسبوعي، لويندوز 10 و11
          </p>
        </div>

        <div className="flow-ar-hero-stage">
          <ArabicHeroScene />
        </div>
      </div>
    </section>
  );
}
