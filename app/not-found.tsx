import { getLocale } from "@/lib/locale";
import { FlowButton } from "@/components/flow/primitives";

export default async function NotFound() {
  const ar = (await getLocale()) === "ar";
  return <main id="flow-main" className="flow-site flow-page flow-not-found"><section className="flow-hero flow-short-hero"><p className="flow-eyebrow">404 · HIRZEXA FLOW</p><h1>{ar ? "لنعد إلى فلو." : "Let’s find your flow."}</h1><p className="flow-hero-copy">{ar ? "هذه الصفحة غير متاحة. اكتشف الإملاء وتدوين الاجتماعات من الصفحة الرئيسية." : "This page is no longer available. Explore dictation and meeting notes from the homepage."}</p><FlowButton href="/">{ar ? "العودة للرئيسية" : "Back to Flow"}</FlowButton></section></main>;
}
