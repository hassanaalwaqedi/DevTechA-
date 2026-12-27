"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { COMPANY_EMAILS, CONTACT_DIRECTORY, CONTACT_FORM_CATEGORIES, recipientForContactCategory } from "@/lib/company-emails";
import { FlowButton } from "./primitives";

export function FlowContactPage({ ar, initialCategory }: { ar: boolean; initialCategory: string }) {
  const [channel, setChannel] = useState(() => recipientForContactCategory(initialCategory) ?? "general");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [reference, setReference] = useState("");
  const idempotency = useRef("");
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const email = COMPANY_EMAILS[channel];

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || status === "success") return;
    const fields = new FormData(event.currentTarget);
    const category = CONTACT_FORM_CATEGORIES.find(item => item.recipient === channel)?.en ?? "General Inquiries";
    idempotency.current ||= crypto.randomUUID();
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-idempotency-key": idempotency.current },
        body: JSON.stringify({ name: fields.get("name"), email: fields.get("email"), company: fields.get("company"), category, overview: fields.get("overview"), budget: "", website: fields.get("website"), locale: ar ? "ar" : "en" }),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error("delivery_failed");
      setReference(result.reference ?? "");
      setStatus("success");
    } catch { setStatus("error"); }
  }

  return <main id="flow-main" className="flow-page">
    <section className="flow-hero flow-short-hero"><p className="flow-eyebrow">{ar ? "فريق هيرزيكسا فلو" : "THE HIRZEXA FLOW TEAM"}</p><h1>{ar ? "لنبدأ" : "It starts with"}<br /><em>{ar ? "بمحادثة." : "a conversation."}</em></h1><p className="flow-hero-copy">{ar ? "سؤال عن فلو، تجربة لفريقك، أو فكرة تود مشاركتها. نحن هنا لنسمعك." : "A question about Flow, a demo for your team, or an idea to share. We’re listening."}</p></section>
    <section className="flow-download-layout flow-wrap flow-contact-layout">
      <div><h2>{ar ? "كيف نساعدك؟" : "How can we help?"}</h2><p className="flow-contact-intro">{ar ? "اختر موضوع رسالتك لتصل إلى الفريق المناسب. لا ترسل كلمات مرور أو تسجيلات خاصة." : "Choose a topic to reach the right team. Please leave passwords and private recordings out of your message."}</p><a className="flow-text-link" href={`mailto:${email}`} dir="ltr">{email}</a><div className="flow-contact-demo"><h3>{ar ? "تفكر في فلو لفريقك؟" : "Exploring Flow for your team?"}</h3><p>{ar ? "احجز وقتًا للحديث عن احتياجات فريقك وإتاحة المنتج." : "Find a time to discuss your team’s needs and product availability."}</p><FlowButton href={loc("/book")}>{ar ? "احجز عرضًا" : "Book a demo"}</FlowButton></div></div>
      <form className="flow-interest-form flow-contact-form" onSubmit={submit}>
        <label htmlFor="contact-topic">{ar ? "الموضوع" : "Topic"}</label><select id="contact-topic" value={channel} disabled={status === "sending" || status === "success"} onChange={event => setChannel(event.target.value as typeof channel)}>{CONTACT_DIRECTORY.map(item => <option key={item.id} value={item.id}>{item.id === "support" ? (ar ? "الدعم الفني لفلو" : "Flow technical support") : ar ? item.ar : item.en}</option>)}</select>
        <label htmlFor="contact-name">{ar ? "الاسم" : "Your name"}</label><input id="contact-name" name="name" autoComplete="name" required maxLength={100} />
        <label htmlFor="contact-email">{ar ? "البريد الإلكتروني" : "Email address"}</label><input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} dir="ltr" />
        <label htmlFor="contact-company">{ar ? "الشركة (اختياري)" : "Company (optional)"}</label><input id="contact-company" name="company" autoComplete="organization" maxLength={120} />
        <label htmlFor="contact-message">{ar ? "رسالتك" : "Your message"}</label><textarea id="contact-message" name="overview" rows={6} required minLength={20} maxLength={3000} aria-describedby="contact-message-help" /><small id="contact-message-help">{ar ? "20 حرفًا على الأقل." : "At least 20 characters."}</small>
        <div className="flow-honeypot" aria-hidden="true"><label htmlFor="contact-website">Website</label><input id="contact-website" name="website" tabIndex={-1} autoComplete="off" /></div>
        <label className="flow-consent"><input type="checkbox" required /><span>{ar ? "أوافق على معالجة بياناتي للرد على رسالتي وفق " : "I agree to my details being used to respond under the "}<Link href={loc("/privacy")}>{ar ? "بيان الخصوصية." : "privacy notice."}</Link></span></label>
        <button type="submit" className="flow-button" disabled={status === "sending" || status === "success"}>{status === "sending" ? (ar ? "جارٍ الإرسال…" : "Sending…") : status === "success" ? (ar ? "تم الإرسال" : "Message sent") : (ar ? "أرسل رسالتي" : "Send message")}</button>
        <div aria-live="polite" className={`flow-form-status ${status}`}>{status === "success" ? <p>{ar ? "تم استلام رسالتك. المرجع: " : "Your message was received. Reference: "}<bdi>{reference}</bdi></p> : status === "error" ? <p>{ar ? "تعذّر تأكيد الإرسال. حاول مجددًا أو راسلنا مباشرة: " : "We couldn’t confirm delivery. Try again or email us directly: "}<a href={`mailto:${email}`}>{email}</a></p> : null}</div>
      </form>
    </section>
  </main>;
}
