import Link from "next/link";
import type { ReactNode } from "react";

interface ConnectorItem {
  id: string;
  name: string;
  tagEn: string;
  tagAr: string;
  href: string;
  accentBg: string;
  icon: ReactNode;
}

const CONNECTORS: ConnectorItem[] = [
  {
    id: "zoom",
    name: "Zoom",
    tagEn: "Meetings",
    tagAr: "اجتماعات",
    href: "/docs/zoom",
    accentBg: "#EBF4FF",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <rect x="2" y="6" width="13.5" height="12" rx="3" fill="#2D8CFF" />
        <path d="M16.5 10.2L22 7.2v9.6l-5.5-3v-3.6z" fill="#2D8CFF" />
      </svg>
    ),
  },
  {
    id: "google-meet",
    name: "Google Meet",
    tagEn: "Meetings",
    tagAr: "اجتماعات",
    href: "/arabic-meeting-notetaker",
    accentBg: "#ECFDF3",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H13v6H3V8.5z" fill="#00832D" />
        <path d="M3 12h10v6H5.5A2.5 2.5 0 0 1 3 15.5V12z" fill="#0066DA" />
        <path d="M13 6h2.5A2.5 2.5 0 0 1 18 8.5v7a2.5 2.5 0 0 1-2.5 2.5H13V6z" fill="#00AC47" />
        <path d="M18 10l4-3v10l-4-3v-4z" fill="#FFBA00" />
      </svg>
    ),
  },
  {
    id: "teams",
    name: "Microsoft Teams",
    tagEn: "Meetings & Sync",
    tagAr: "اجتماعات ومزامنة",
    href: "/integrations",
    accentBg: "#EEF0FF",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <circle cx="17.5" cy="7.5" r="2.5" fill="#7B83EB" />
        <path d="M14.5 11.2h5.2a1.8 1.8 0 0 1 1.8 1.8v3.6a3.4 3.4 0 0 1-3.4 3.4h-.8a2.8 2.8 0 0 1-2.8-2.8v-6z" fill="#5059C9" />
        <rect x="2.5" y="6.5" width="12.5" height="12.5" rx="2.5" fill="#4B53BC" />
        <path d="M6.2 10.2h5.1v1.4H9.5v4.3H8v-4.3H6.2v-1.4z" fill="#fff" />
      </svg>
    ),
  },
  {
    id: "notion",
    name: "Notion",
    tagEn: "1-Click Export",
    tagAr: "تصدير مباشر",
    href: "/integrations",
    accentBg: "#F4F3F1",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="#fff" stroke="#18181B" strokeWidth="1.8" />
        <path d="M8.5 16.5V7.8l6.2 8.7V7.8" fill="none" stroke="#18181B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "slack",
    name: "Slack",
    tagEn: "1-Click Export",
    tagAr: "تصدير مباشر",
    href: "/integrations",
    accentBg: "#FDF2F8",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <rect x="5" y="10" width="5.5" height="2.4" rx="1.2" fill="#E01E5A" />
        <rect x="10" y="5" width="2.4" height="5.5" rx="1.2" fill="#36C5F0" />
        <rect x="13.5" y="11.6" width="5.5" height="2.4" rx="1.2" fill="#2EB67D" />
        <rect x="11.6" y="13.5" width="2.4" height="5.5" rx="1.2" fill="#ECB22E" />
        <circle cx="6.2" cy="14.7" r="1.2" fill="#E01E5A" />
        <circle cx="14.7" cy="6.2" r="1.2" fill="#36C5F0" />
        <circle cx="17.8" cy="9.3" r="1.2" fill="#2EB67D" />
        <circle cx="9.3" cy="17.8" r="1.2" fill="#ECB22E" />
      </svg>
    ),
  },
  {
    id: "github",
    name: "GitHub",
    tagEn: "Issues & Code",
    tagAr: "مهام وكود",
    href: "/integrations",
    accentBg: "#F4F4F5",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path
          fill="#18181B"
          d="M12 2.2a9.8 9.8 0 0 0-3.1 19.1c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.2-3.4-1.2-.5-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.7 1a9.4 9.4 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1a3.6 3.6 0 0 1 .1 2.7 3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.8v2.7c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2z"
        />
      </svg>
    ),
  },
  {
    id: "jira",
    name: "Jira",
    tagEn: "Action Items",
    tagAr: "مهام العمل",
    href: "/integrations",
    accentBg: "#EFF6FF",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path d="M12.2 3L20 10.8a1.2 1.2 0 0 1 0 1.7L12.2 20.3l-3-3 5.7-5.7-5.7-5.7 3-2.9z" fill="#2684FF" />
        <path d="M7.6 7.6L12 12l-4.4 4.4-3-3a1.2 1.2 0 0 1 0-1.7l3-4.1z" fill="#0052CC" />
      </svg>
    ),
  },
  {
    id: "google-calendar",
    name: "Google Calendar",
    tagEn: "Calendar",
    tagAr: "التقويم",
    href: "/integrations/google",
    accentBg: "#EFF6FF",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <rect x="3.5" y="4" width="17" height="16.5" rx="2.8" fill="#fff" stroke="#4285F4" strokeWidth="1.8" />
        <path d="M3.5 8.5h17" stroke="#EA4335" strokeWidth="1.8" />
        <text x="12" y="16.6" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#18181B" fontFamily="Arial,sans-serif">
          31
        </text>
      </svg>
    ),
  },
  {
    id: "outlook",
    name: "Microsoft Outlook",
    tagEn: "Calendar & Mail",
    tagAr: "التقويم والبريد",
    href: "/integrations",
    accentBg: "#EBF5FF",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <rect x="8" y="5" width="13" height="14" rx="2" fill="#28A8EA" />
        <path d="M8 7l6.5 4.8L21 7" fill="none" stroke="#fff" strokeWidth="1.6" />
        <rect x="3" y="7" width="10" height="10" rx="2" fill="#0F6CBD" />
        <circle cx="8" cy="12" r="2.7" fill="none" stroke="#fff" strokeWidth="1.6" />
      </svg>
    ),
  },
  {
    id: "onedrive",
    name: "OneDrive",
    tagEn: "Files & Export",
    tagAr: "ملفات وتصدير",
    href: "/integrations",
    accentBg: "#EBF5FF",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path d="M9.6 8.2a5.2 5.2 0 0 1 9.5 2.1A3.6 3.6 0 0 1 18.4 17H6.8a3.8 3.8 0 0 1-.8-7.5 5 5 0 0 1 3.6-1.3z" fill="#0364B8" />
        <path d="M13.5 11.4a3.6 3.6 0 0 1 5.6 2A3.2 3.2 0 0 1 18.3 17H9.8l3.7-5.6z" fill="#28A8EA" />
      </svg>
    ),
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    tagEn: "Knowledge MCP",
    tagAr: "Knowledge MCP",
    href: "/docs/mcp",
    accentBg: "#ECFDF5",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <circle cx="12" cy="12" r="8.2" fill="none" stroke="#10A37F" strokeWidth="1.8" />
        <path d="M12 6.8v10.4M7.5 9.4l9 5.2M16.5 9.4l-9 5.2" stroke="#10A37F" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "claude",
    name: "Claude",
    tagEn: "Knowledge MCP",
    tagAr: "Knowledge MCP",
    href: "/docs/mcp",
    accentBg: "#FFF3EC",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <path
          d="M12 3.5v17M5.5 7.2l13 9.6M18.5 7.2l-13 9.6M3.8 12h16.4"
          stroke="#D97757"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    id: "cursor",
    name: "Cursor",
    tagEn: "Vibe Coding & MCP",
    tagAr: "Vibe Coding و MCP",
    href: "/vibe-coding-mcp",
    accentBg: "#F4F4F5",
    icon: (
      <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
        <polygon points="12,3 20.2,7.7 20.2,16.3 12,21 3.8,16.3 3.8,7.7" fill="#18181B" />
        <polygon points="12,5.6 17.8,9 12,12.4 6.2,9" fill="#FFF9F5" />
        <polygon points="12,12.4 17.8,9 17.8,15.3 12,18.6" fill="#F3B8D2" />
      </svg>
    ),
  },
];

export function ConnectorsMarquee({
  ar,
  label,
  compact = false,
  dark = false,
}: {
  ar: boolean;
  label?: string;
  compact?: boolean;
  dark?: boolean;
}) {
  const loc = (href: string) => (ar ? `/ar${href}` : href);
  const heading =
    label ??
    (ar
      ? "يتكامل بسلاسة مع أدوات اجتماعاتك وعملك والذكاء الاصطناعي"
      : "Connects seamlessly with your meetings, workspace & AI assistants");

  const renderGroup = (duplicate: boolean) => (
    <div className="flow-marquee-group" aria-hidden={duplicate || undefined}>
      {CONNECTORS.map((item) => (
        <Link
          key={duplicate ? `${item.id}-dup` : item.id}
          href={loc(item.href)}
          className="flow-marquee-pill"
          tabIndex={duplicate ? -1 : undefined}
        >
          <span
            className="flow-marquee-icon"
            style={dark ? undefined : { background: item.accentBg }}
            aria-hidden="true"
          >
            {item.icon}
          </span>
          <span className="flow-marquee-text">
            <strong dir="ltr">{item.name}</strong>
            <small>{ar ? item.tagAr : item.tagEn}</small>
          </span>
        </Link>
      ))}
    </div>
  );

  return (
    <section
      className={`flow-marquee${compact ? " is-compact" : ""}${dark ? " is-dark" : ""}`}
      aria-label={heading}
    >
      <p className="flow-marquee-label">{heading}</p>
      <div className="flow-marquee-viewport" dir="ltr">
        <div className={`flow-marquee-track ${ar ? "is-rtl-flow" : "is-ltr-flow"}`}>
          {renderGroup(false)}
          {renderGroup(true)}
        </div>
      </div>
    </section>
  );
}
