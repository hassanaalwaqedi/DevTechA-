import { HIRZEXA_BRAND } from "@/lib/brand";

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const EmailTypography = "font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.7;color:#202020;";
export const EmailLogo = () => `<img src="${HIRZEXA_BRAND.emailLogo}" width="240" height="53" alt="HIRZEXA" style="display:block;width:240px;max-width:100%;height:auto;background:#ffffff;border:8px solid #ffffff;" />`;
export const EmailHeader = () => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:24px;background:#ffffff;">${EmailLogo()}</td></tr></table>`;
export const EmailDivider = () => '<hr style="border:0;border-top:1px solid #dedede;margin:24px 0;" />';
export const EmailSignature = () => '<p style="font-family:Arial,sans-serif;color:#303030;">HIRZEXA · <a href="mailto:support@hirzexa.com" style="color:#303030;">support@hirzexa.com</a></p>';
export const EmailFooter = () => `<div style="padding:24px;background:#f5f5f5;${EmailTypography}">${EmailSignature()}<p><a href="https://hirzexa.com/privacy" style="color:#303030;">Privacy / الخصوصية</a> · <a href="https://hirzexa.com/terms" style="color:#303030;">Terms / الشروط</a> · <a href="https://hirzexa.com" style="color:#303030;">hirzexa.com</a></p></div>`;
export function EmailButton(label: string, href: string) {
  if (!/^(https:\/\/|mailto:)/i.test(href)) throw new Error("Email buttons require HTTPS or mailto links");
  return `<a href="${escape(href)}" style="display:inline-block;padding:13px 22px;background:#202020;color:#ffffff;border-radius:6px;font-family:Arial,sans-serif;text-decoration:none;font-weight:bold;">${escape(label)}</a>`;
}
export const EmailLayout = (body: string) => `<!doctype html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;background:#f5f5f5;"><table role="presentation" width="100%"><tr><td align="center"><div style="max-width:640px;background:white;${EmailTypography}">${EmailHeader()}${body}${EmailFooter()}</div></td></tr></table></body></html>`;

/** Presentation-only adapter for existing and queued HTML. Never changes links or message text. */
export function brandEmail(html: string): string {
  if (html.includes('data-hirzexa-brand="v2"')) return html;
  let result = html.replace(/style="([^"]*)"/gi, (_match, style: string) => {
    const neutral = style.replace(/#([a-f\d]{6}|[a-f\d]{3})\b/gi, (_color, hex: string) => {
      const full = hex.length === 3 ? hex.split("").map(c => c + c).join("") : hex;
      const channels = [0,2,4].map(i => parseInt(full.slice(i, i+2),16));
      const gray = Math.round(channels[0]*0.2126 + channels[1]*0.7152 + channels[2]*0.0722).toString(16).padStart(2,"0");
      return `#${gray.repeat(3)}`;
    }).replace(/rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)([^)]*)\)/gi, (_m,r,g,b,tail) => { const gray=Math.round(Number(r)*.2126+Number(g)*.7152+Number(b)*.0722); return `${tail ? "rgba" : "rgb"}(${gray},${gray},${gray}${tail})`; });
    return `style="${neutral}"`;
  });
  // Replace only company-owned mark images, never candidate content or third-party logos.
  result = result.replace(/<img\b[^>]*src="[^"]*\/brand\/(?:v2\/)?(?:hirzexa-mark|flow-symbol)\.(?:png|svg)"[^>]*>/gi, () => '<img src="https://hirzexa.com/brand/v2/hirzexa-mark.png" width="34" height="34" alt="HIRZEXA" style="display:block;background:#ffffff;border:2px solid #ffffff;border-radius:8px;" />');
  const marker = '<div data-hirzexa-brand="v2" style="display:none;"></div>';
  if (/<body\b/i.test(result)) {
    result = result.replace(/(<body\b[^>]*>)/i, `$1${marker}${EmailHeader()}`);
    return result.replace(/<\/body>/i, `${EmailFooter()}</body>`);
  }
  return EmailLayout(`${marker}${result}`);
}
