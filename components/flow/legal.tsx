import Link from "next/link";
import { FLOW_LEGAL } from "@/lib/flow-legal-config";
import { privacyDocument, termsDocument, type LegalDocument } from "@/lib/flow-legal-content";
import { accountDeletionDocument } from "@/lib/flow-account-deletion-content";

export function LegalLayout({ document, ar, dated = true }: { document: LegalDocument; ar: boolean; dated?: boolean }) {
  const loc = (href: string) => (ar && href.startsWith("/") && !href.startsWith("/ar") ? `/ar${href}` : href);
  const date = (value: string) => new Intl.DateTimeFormat(ar ? "ar" : "en", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
  const contents = <ol>{document.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>;
  return <main id="flow-main" className="flow-page flow-legal" dir={ar ? "rtl" : "ltr"}>
    <header className="flow-legal-intro">
      <p className="flow-eyebrow" dir="ltr">HIRZEXA FLOW</p>
      <h1><span className="sr-only">HIRZEXA Flow — </span>{document.title}</h1>
      <p>{document.intro}</p>
      <a className="flow-legal-deletion-cta" href={`mailto:${FLOW_LEGAL.supportEmail}?subject=Account%20Deletion%20Request`}>{ar ? "طلب حذف الحساب" : "Request account deletion"}</a>
      {dated ? <dl className="flow-legal-dates"><div><dt>{ar ? "تاريخ السريان" : "Effective"}</dt><dd><time dateTime={FLOW_LEGAL.effectiveDate}>{date(FLOW_LEGAL.effectiveDate)}</time></dd></div><div><dt>{ar ? "آخر تحديث" : "Last updated"}</dt><dd><time dateTime={FLOW_LEGAL.updatedDate}>{date(FLOW_LEGAL.updatedDate)}</time></dd></div></dl> : null}
      <nav className="flow-legal-related" aria-label={ar ? "روابط ذات صلة" : "Related information"}>
        <Link href={loc("/privacy")}>{ar ? "الخصوصية" : "Privacy"}</Link><Link href={loc("/terms")}>{ar ? "الشروط" : "Terms"}</Link><Link href={loc("/account-deletion")}>{ar ? "حذف الحساب" : "Account deletion"}</Link><Link href={loc("/integrations/google")}>{ar ? "تكامل Google" : "Google integration"}</Link><a href={`mailto:${FLOW_LEGAL.supportEmail}`}>{ar ? "الدعم" : "Support"}</a>
      </nav>
    </header>
    <div className="flow-legal-grid">
      <aside className="flow-legal-toc"><nav aria-label={ar ? "محتويات الصفحة" : "On this page"}><p>{ar ? "في هذه الصفحة" : "On this page"}</p>{contents}</nav></aside>
      <details className="flow-legal-mobile-toc"><summary>{ar ? "محتويات الصفحة" : "On this page"}</summary><nav aria-label={ar ? "محتويات الصفحة للجوال" : "Page contents for mobile"}>{contents}</nav></details>
      <article>{document.sections.map(section => <section className="flow-legal-section" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}>
        <h2 id={`${section.id}-heading`}>{section.title}</h2>
        {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {section.table ? <div className="flow-legal-table"><table><caption className="sr-only">{section.title}</caption><thead><tr>{section.table.headers.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead><tbody>{section.table.rows.map(([category, description]) => <tr key={category}><th scope="row">{category}</th><td>{description}</td></tr>)}</tbody></table></div> : null}
        {section.links ? <ul className="flow-legal-section-links">{section.links.map(link => <li key={link.href}>{link.href.startsWith("/") ? <Link href={loc(link.href)}>{link.label}</Link> : <a href={link.href}>{link.label}</a>}</li>)}</ul> : null}
      </section>)}<a className="flow-legal-back" href="#flow-main">{ar ? "العودة إلى بداية الصفحة" : "Back to top"} ↑</a></article>
    </div>
  </main>;
}

export function LegalPage({ kind, ar }: { kind: "privacy" | "terms" | "account-deletion"; ar: boolean }) {
  const document = kind === "privacy" ? privacyDocument(ar) : kind === "terms" ? termsDocument(ar) : accountDeletionDocument(ar);
  return <LegalLayout ar={ar} document={document} dated={kind !== "account-deletion"} />;
}
