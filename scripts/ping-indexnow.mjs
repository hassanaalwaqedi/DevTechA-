/**
 * Submits all canonical public HIRZEXA URLs to IndexNow (Bing, Yandex, Seznam, Naver, ChatGPT Search).
 * Run after Vercel finishes deploying:
 *   node scripts/ping-indexnow.mjs
 */
const SITE_URL = "https://hirzexa.com";
const HOST = "hirzexa.com";
const KEY = "hirzexa4f8c9b2e1a7d6035c8e2a9f4b1d7063e";
const KEY_LOCATION = `${SITE_URL}/${KEY}.txt`;

const ROUTES = [
  "/",
  "/notetaker",
  "/download",
  "/compare/wispr-flow",
  "/arabic-voice-dictation",
  "/windows-ai-dictation",
  "/business",
  "/pricing",
  "/lab",
  "/integrations",
  "/integrations/google",
  "/docs/zoom",
  "/security",
  "/help",
  "/about",
  "/careers",
  "/contact",
  "/book",
  "/privacy",
  "/terms",
  "/account-deletion",
];

const urlList = ROUTES.map((r) => `${SITE_URL}${r === "/" ? "/" : r}`);

const keyCheck = await fetch(KEY_LOCATION, { cache: "no-store" });
if (!keyCheck.ok) {
  console.error(`IndexNow key file not live yet at ${KEY_LOCATION} (HTTP ${keyCheck.status}). Wait for Vercel deploy and retry.`);
  process.exit(1);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  }),
});

console.log(`IndexNow response: HTTP ${res.status} (${urlList.length} URLs submitted)`);
if (res.status !== 200 && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
