import { getPublishedJobsResult } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { flowMetadata } from "@/lib/flow-metadata";
import { CareersDirectory } from "@/components/careers-directory";
import { companyMailto } from "@/lib/company-emails";

export const generateMetadata = () => flowMetadata("/careers");
export default async function CareersPage() {
  const [locale, listing] = await Promise.all([getLocale(), getPublishedJobsResult()]);
  const ar = locale === "ar";
  return <main id="flow-main" className="flow-page flow-careers"><section className="flow-hero flow-short-hero"><p className="flow-eyebrow">{ar ? "اعمل معنا" : "MAKE SOMETHING THAT MATTERS"}</p><h1>{ar ? "أفكارك قد تغيّر" : "Your next chapter."}<br /><em>{ar ? "طريقة العمل." : "A more human future."}</em></h1><p className="flow-hero-copy">{ar ? "ساعدنا على بناء برمجيات ذكية وتجربة صوتية تبدأ بفهم الإنسان. استكشف الفرص الحالية في هيرزيكسا." : "Help us build intelligent software and a voice experience that begins with understanding people. Explore current opportunities at HIRZEXA."}</p></section><section className="flow-wrap flow-careers-directory"><div className="flow-section-top"><h2>{ar ? "فرص العمل الحالية." : "Open opportunities."}</h2><a className="flow-text-link" href={companyMailto("careers", "Careers at HIRZEXA")}>careers@hirzexa.com</a></div><CareersDirectory initialJobs={listing.jobs} available={listing.available} arabic={ar} /></section></main>;
}
