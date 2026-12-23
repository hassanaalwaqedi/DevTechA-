import "server-only";
import { flowRoutes } from "@/lib/flow-config";
import { SITE_URL } from "@/lib/site";

export const INDEXNOW_KEY = "hirzexa4f8c9b2e1a7d6035c8e2a9f4b1d7063e";
export const INDEXNOW_KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

export function getCanonicalPublicUrls(): string[] {
  const unique = new Set<string>();
  for (const route of [...flowRoutes, "/book"]) {
    const normalized = route === "/" ? "" : route;
    unique.add(`${SITE_URL}${normalized}`);
    unique.add(`${SITE_URL}/ar${normalized}`);
  }
  return Array.from(unique);
}

export async function submitIndexNowUrls(urls?: string[]): Promise<{
  ok: boolean;
  status: number;
  submittedCount: number;
  urls: string[];
  error?: string;
}> {
  const host = new URL(SITE_URL).hostname;
  const candidateList = (urls && urls.length > 0 ? urls : getCanonicalPublicUrls())
    .map((u) => u.trim())
    .filter((u) => {
      try {
        const parsed = new URL(u);
        return parsed.protocol === "https:" && parsed.hostname === host;
      } catch {
        return false;
      }
    });

  if (candidateList.length === 0) {
    return {
      ok: false,
      status: 400,
      submittedCount: 0,
      urls: [],
      error: "No valid canonical URLs provided for IndexNow submission.",
    };
  }

  try {
    const res = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: INDEXNOW_KEY_LOCATION,
        urlList: candidateList,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    const ok = res.status === 200 || res.status === 202;
    let error: string | undefined;
    if (!ok) {
      const bodyText = await res.text().catch(() => "");
      error = bodyText.slice(0, 220) || `IndexNow returned HTTP ${res.status}.`;
    }

    return {
      ok,
      status: res.status,
      submittedCount: candidateList.length,
      urls: candidateList,
      ...(error ? { error } : {}),
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      submittedCount: candidateList.length,
      urls: candidateList,
      error: err instanceof Error ? err.message.slice(0, 220) : "IndexNow network request failed.",
    };
  }
}
