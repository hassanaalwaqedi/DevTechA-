
import { HIRZEXA_BRAND } from "@/lib/brand";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

export function Waveform() {
  return <span className="flow-wave" aria-hidden="true">{[9, 16, 25, 13, 30, 20, 11, 24, 17, 8, 21, 12].map((height, i) => <i key={i} style={{ height, "--delay": `${i * -0.13}s` } as CSSProperties} />)}</span>;
}

export function VoiceCapsule({ ar = false }: { ar?: boolean }) {
  return <div className="flow-capsule"><Image src={HIRZEXA_BRAND.mark} alt="" width={27} height={27} /><span dir="ltr">Flow</span><Waveform /><span className="flow-capsule-key" aria-hidden="true">{ar ? "صوتك" : "voice"}</span></div>;
}

export function FlowButton({ children, href = "/download", light = false }: { children: ReactNode; href?: string; light?: boolean }) {
  return <Link className={`flow-button${light ? " flow-button-light" : ""}`} href={href}>{children}</Link>;
}

export function Photo({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return <div className={`flow-photo ${className}`}><Image src={`/images/flow/${src}.webp`} alt={alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 70vw, 1100px" priority={priority} /></div>;
}

export function Campaign({ ar }: { ar: boolean }) {
  return <section className="flow-campaign" data-flow-dark><Photo src="campaign/19-city" alt={ar ? "مشهد توضيحي مولد لمحترف عربي يسير في المدينة عند الغروب" : "Generated editorial scene of an Arab professional walking through the city at sunset"} /><div className="flow-campaign-copy"><p className="flow-eyebrow">HIRZEXA FLOW</p><h2>{ar ? "صوتك يغيّر" : "Your voice changes"}<br /><em>{ar ? "طريقة عملك." : "everything."}</em></h2><FlowButton light>{ar ? "اكتشف هيرزيكسا فلو" : "Get HIRZEXA Flow"}</FlowButton></div></section>;
}
