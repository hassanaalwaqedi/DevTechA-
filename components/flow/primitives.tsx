
import { HIRZEXA_BRAND } from "@/lib/brand";
import { FLOW_WINDOWS_RELEASE } from "@/lib/flow-config";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

export function WindowsMark({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="1" y="1" width="6.2" height="6.2" rx="0.6" />
      <rect x="8.8" y="1" width="6.2" height="6.2" rx="0.6" />
      <rect x="1" y="8.8" width="6.2" height="6.2" rx="0.6" />
      <rect x="8.8" y="8.8" width="6.2" height="6.2" rx="0.6" />
    </svg>
  );
}

export function Waveform() {
  return <span className="flow-wave" aria-hidden="true">{[9, 16, 25, 13, 30, 20, 11, 24, 17, 8, 21, 12].map((height, i) => <i key={i} style={{ height, "--delay": `${i * -0.13}s` } as CSSProperties} />)}</span>;
}

export function VoiceCapsule({ ar = false }: { ar?: boolean }) {
  return <div className="flow-capsule"><Image src={HIRZEXA_BRAND.mark} alt="" width={27} height={27} /><span dir="ltr">Flow</span><Waveform /><span className="flow-capsule-key" aria-hidden="true">{ar ? "صوتك" : "voice"}</span></div>;
}

export function FlowButton({
  children,
  href = "/download",
  light = false,
  secondary = false,
}: {
  children: ReactNode;
  href?: string;
  light?: boolean;
  secondary?: boolean;
}) {
  return (
    <Link
      className={`flow-button${light ? " flow-button-light" : ""}${secondary ? " flow-button-secondary" : ""}`}
      href={href}
    >
      {children}
    </Link>
  );
}

export function WindowsDownloadButton({ ar, light = false, label }: { ar: boolean; light?: boolean; label?: string }) {
  const text = label ?? (ar ? "تنزيل لويندوز" : "Download for Windows");
  return (
    <a
      className={`flow-button${light ? " flow-button-light" : ""}`}
      href={FLOW_WINDOWS_RELEASE.downloadPath}
      target="_blank"
      rel="noopener noreferrer"
      style={{ gap: 9 }}
    >
      <WindowsMark size={14} />
      <span>{text}</span>
    </a>
  );
}

export function Photo({ src, alt, className = "", priority = false }: { src: string; alt: string; className?: string; priority?: boolean }) {
  return <div className={`flow-photo ${className}`}><Image src={`/images/flow/${src}.webp`} alt={alt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 70vw, 1100px" priority={priority} /></div>;
}

export function Campaign({ ar }: { ar: boolean }) {
  return <section className="flow-campaign" data-flow-dark><Photo src="campaign/19-city" alt={ar ? "مشهد توضيحي مولد لمحترف عربي يسير في المدينة عند الغروب" : "Generated editorial scene of an Arab professional walking through the city at sunset"} /><div className="flow-campaign-copy"><p className="flow-eyebrow">HIRZEXA FLOW</p><h2>{ar ? "صوتك يغيّر" : "Your voice changes"}<br /><em>{ar ? "طريقة عملك." : "everything."}</em></h2><WindowsDownloadButton ar={ar} light /></div></section>;
}
