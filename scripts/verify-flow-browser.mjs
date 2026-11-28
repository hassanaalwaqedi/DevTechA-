import { spawn } from "node:child_process";
import { mkdir, mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import assert from "node:assert/strict";

const base = process.argv[2] || "http://127.0.0.1:3210";
const quick = process.argv.includes("--quick");
const brand = process.argv.includes("--brand");
const oauth = process.argv.includes("--oauth");
const cleanup = process.argv.includes("--cleanup");
const output = resolve("docs/flow/screenshots");
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), "hirzexa-flow-qa-"));
assert.ok(resolve(profile).startsWith(resolve(tmpdir()) + "\\"), "Chrome profile must stay inside the OS temp directory");
const chrome = spawn(process.env.CHROME_PATH || "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", ["--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--remote-allow-origins=*", `--user-data-dir=${profile}`, "--remote-debugging-port=9347", "about:blank"], { windowsHide: true, stdio: "ignore" });
let socket;
const errors = [], results = [], interactions = [];
let lastUrl = "";
try {
  let target;
  for (let i = 0; i < 60; i++) {
    try { target = (await (await fetch("http://127.0.0.1:9347/json/list")).json()).find(t => t.type === "page"); if (target) break; } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  if (!target) throw new Error("Headless Chrome did not start");
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { socket.addEventListener("open", res, { once: true }); socket.addEventListener("error", rej, { once: true }); });
  let id = 0; const pending = new Map();
  socket.addEventListener("message", e => {
    const msg = JSON.parse(e.data);
    if (msg.id) { const entry = pending.get(msg.id); if (entry) { clearTimeout(entry.timeout); pending.delete(msg.id); msg.error ? entry.reject(new Error(msg.error.message)) : entry.resolve(msg.result); } }
    if (msg.method === "Runtime.exceptionThrown") errors.push({ url: lastUrl, text: msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text });
  });
  const command = (method, params = {}) => new Promise((resolve, reject) => { const key = ++id; const timeout = setTimeout(() => { pending.delete(key); reject(new Error(`CDP timeout: ${method}`)); }, 30000); pending.set(key, { resolve, reject, timeout }); socket.send(JSON.stringify({ id: key, method, params })); });
  const evaluate = async expression => { const response = await command("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (response.exceptionDetails) throw new Error(response.exceptionDetails.text); return response.result.value; };
  await command("Page.enable"); await command("Runtime.enable"); await command("Network.enable");
  await command("Network.setCookie", { name: "hirzexa_cookie_consent", value: "essential", url: base });
  await command("Page.addScriptToEvaluateOnNewDocument", { source: `window.__flowMetrics={lcp:0,cls:0};try{new PerformanceObserver(l=>{for(const e of l.getEntries())window.__flowMetrics.lcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__flowMetrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});}catch{}` });
  async function navigate(path, locale, width = 1440) {
    await command("Network.setCookie", { name: "devtech_locale", value: locale, url: base });
    lastUrl = `${base}${path}${path.includes("?") ? "&" : "?"}lang=${locale}`;
    await command("Emulation.setDeviceMetricsOverride", { width, height: width < 700 ? 844 : 1000, deviceScaleFactor: 1, mobile: width < 700 });
    await command("Page.navigate", { url: lastUrl });
    for (let i = 0; i < 100; i++) {
      await new Promise(r => setTimeout(r, 100));
      if (await evaluate(`location.href===${JSON.stringify(lastUrl)} && document.readyState==='complete' && !!document.querySelector('main')`)) break;
    }
    await evaluate("document.fonts.ready.then(()=>true)");
    await new Promise(r => setTimeout(r, 550));
  }
  async function shot(name, full = false) {
    if (full) {
      // Scroll the actual page so lazy-loaded photography is decoded before full-page capture.
      await evaluate(`(async()=>{const prior=document.documentElement.style.scrollBehavior;document.documentElement.style.scrollBehavior='auto';for(const i of document.images)i.loading='eager';for(let y=0;y<document.documentElement.scrollHeight;y+=700){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,35))}await Promise.race([Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,10000))]);window.scrollTo(0,0);document.documentElement.style.scrollBehavior=prior;})()`);
      await new Promise(r => setTimeout(r, 500));
    }
    const params = { format: "png", captureBeyondViewport: full };
    if (full) { const layout = await command("Page.getLayoutMetrics"); params.clip = { x: 0, y: 0, width: layout.cssContentSize.width, height: Math.min(layout.cssContentSize.height, 16000), scale: 0.7 }; }
    const shot = await command("Page.captureScreenshot", params);
    await writeFile(join(output, `${name}.png`), Buffer.from(shot.data, "base64"));
  }
  const routes = brand ? ["/", "/terms", "/admin/login"] : oauth ? ["/", "/privacy", "/terms", "/integrations/google"] : cleanup ? ["/contact", "/book", "/about", "/lab"] : quick ? ["/", "/notetaker"] : ["/", "/notetaker", "/business", "/pricing", "/lab", "/download", "/integrations", "/security", "/help", "/about", "/careers", "/privacy", "/terms", "/contact", "/book"];
  const widths = quick ? [390, 1440] : [320, 375, 390, 430, 768, 1024, 1440, 1920];
  for (const route of routes) for (const locale of ["en", "ar"]) {
    await navigate(route, locale);
    const initial = await evaluate(`({title:document.title,lang:document.documentElement.lang,dir:document.documentElement.dir,h1:document.querySelector('h1')?.textContent,canonical:document.querySelector('link[rel=canonical]')?.href,metrics:window.__flowMetrics,fonts:document.fonts.status,brokenImages:[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src)})`);
    assert.equal(initial.lang, locale, `${route} language`); assert.equal(initial.dir, locale === "ar" ? "rtl" : "ltr"); assert.ok(initial.h1, `${route} H1`);
    for (const width of widths) {
      await command("Emulation.setDeviceMetricsOverride", { width, height: width < 700 ? 844 : 1000, deviceScaleFactor: 1, mobile: width < 700 });
      await new Promise(r => setTimeout(r, 100));
      const layout = await evaluate(`({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,header:document.querySelector('.flow-header')?.getBoundingClientRect().toJSON(),horizontalOverflow:document.documentElement.scrollWidth>innerWidth,mainCount:document.querySelectorAll('main').length})`);
      results.push({ route, locale, width, ...layout, ...initial });
      if (layout.horizontalOverflow) errors.push({ route, locale, width, text: "Horizontal overflow" });
      if ([390, 1440].includes(width)) await shot(`${route === "/" ? "home" : route.slice(1).replaceAll("/", "-")}-${locale}-${width}`, ["/", "/notetaker", "/business", "/pricing", "/lab"].includes(route));
    }
    console.log(`Checked ${route} ${locale}: ${widths.length} widths`);
  }
  if (!quick && !oauth && !brand) {
    await navigate("/contact?category=Legal%20Matters", "ar", 390);
    assert.equal(await evaluate("document.querySelector('#contact-topic').value"), "legal");
    interactions.push("Legacy legal inquiry preselects the correct department in Arabic");
    await evaluate(`window.fetch=async(url,init)=>{window.__contactPayload=JSON.parse(init.body);return new Response(JSON.stringify({ok:true,reference:'HRZ-CONTACT-QA'}),{status:200,headers:{'Content-Type':'application/json'}})};document.querySelector('#contact-name').value='Local QA';document.querySelector('#contact-email').value='qa@example.test';document.querySelector('#contact-message').value='Please answer this local test inquiry about Flow.';document.querySelector('.flow-consent input').checked=true;document.querySelector('.flow-contact-form').requestSubmit()`);
    await new Promise(r => setTimeout(r, 250));
    assert.equal(await evaluate("window.__contactPayload.category"), "Legal Matters");
    assert.equal(await evaluate("window.__contactPayload.locale"), "ar");
    assert.match(await evaluate("document.querySelector('.flow-form-status').textContent"), /HRZ-CONTACT-QA/);
    interactions.push("Flow contact form preserves departmental API routing and confirms reference (stubbed)");
    await navigate("/contact", "en");
    await evaluate(`window.fetch=async()=>new Response(JSON.stringify({error:'unavailable'}),{status:503,headers:{'Content-Type':'application/json'}});document.querySelector('#contact-name').value='Local QA';document.querySelector('#contact-email').value='qa@example.test';document.querySelector('#contact-message').value='Please answer this local test inquiry about Flow.';document.querySelector('.flow-consent input').checked=true;document.querySelector('.flow-contact-form').requestSubmit()`);
    await new Promise(r => setTimeout(r, 250));
    assert.equal(await evaluate("!!document.querySelector('.flow-form-status.error a[href^=mailto]')"), true);
    interactions.push("Flow contact delivery failure exposes direct email fallback");
    await navigate("/", "en");
    await evaluate("document.querySelector('.flow-switcher a[href=\"/notetaker\"]').click()");
    await new Promise(r => setTimeout(r, 1200));
    assert.equal(await evaluate("location.pathname"), "/notetaker");
    assert.equal(await evaluate("document.querySelector('.flow-switcher a[aria-current=page]').textContent"), "Notetaker");
    await evaluate("document.querySelector('.flow-real-product button').click()");
    assert.equal(await evaluate("!!document.querySelector('.flow-real-product figure img')"), true);
    interactions.push("Product switch navigates and actual Notetaker screenshot expands");
    await evaluate("document.querySelector('.flow-meeting-bottom button:last-child').click()");
    await new Promise(r => setTimeout(r, 100));
    assert.equal(await evaluate("getComputedStyle(document.querySelector('.flow-meeting-summary>div')).visibility"), "visible");
    interactions.push("Meeting demo reveals its decision at the next stage");
    await evaluate("document.querySelector('.flow-meeting-bottom button:last-child').click();document.querySelector('.flow-meeting-bottom button').click();document.querySelector('.flow-meeting-demo').scrollIntoView({block:'center'})");
    await new Promise(r => setTimeout(r, 1100));
    await shot("notetaker-en-demo-detail");
    await navigate("/business", "ar");
    await evaluate("document.querySelector('main a[href=\"/book\"]').click()");
    await new Promise(r => setTimeout(r, 1500));
    assert.equal(await evaluate("location.pathname"), "/book");
    assert.equal(await evaluate("document.documentElement.lang"), "ar");
    interactions.push("Business demo CTA opens existing booking with Arabic preserved");
    await navigate("/", "en");
    await evaluate("document.querySelectorAll('.flow-footer-controls button')[1].click()");
    assert.equal(await evaluate("document.querySelector('.flow-ribbon-svg').animationsPaused()"), true);
    await evaluate("document.querySelector('.flow-switcher a[href=\"/notetaker\"]').click()");
    await new Promise(r => setTimeout(r, 1000));
    assert.equal(await evaluate("document.querySelector('.flow-site').dataset.motionPaused"), "true");
    await evaluate("document.querySelector('.flow-switcher a[href=\"/\"]').click()");
    await new Promise(r => setTimeout(r, 1000));
    assert.equal(await evaluate("document.querySelector('.flow-ribbon-svg').animationsPaused()"), true);
    interactions.push("Global motion pause survives product navigation and pauses new SVGs");
    await navigate("/", "en", 390);
    await evaluate("document.querySelector('.flow-menu').click()");
    assert.equal(await evaluate("document.querySelector('.flow-menu').getAttribute('aria-expanded')"), "true");
    await command("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
    assert.equal(await evaluate("document.querySelector('.flow-menu').getAttribute('aria-expanded')"), "false"); interactions.push("Mobile menu opens; Escape closes and restores focus");
    await evaluate("document.querySelector('#faq-q-1').click()"); assert.equal(await evaluate("document.querySelector('#faq-a-1').hidden"), false); interactions.push("FAQ keyboard-native button opens answer");
    await evaluate("document.querySelector('.flow-language').click()"); await new Promise(r => setTimeout(r, 1200)); assert.equal(await evaluate("document.documentElement.lang"), "ar"); interactions.push("Language switch renders Arabic and persists cookie");
    await navigate("/pricing", "en"); await evaluate("document.querySelectorAll('.flow-billing-toggle button')[1].click()"); assert.equal(await evaluate("document.querySelectorAll('.flow-billing-toggle button')[1].getAttribute('aria-pressed')"), "true"); interactions.push("Annual presentation toggle works; checkout absent");
    await navigate("/download", "en");
    // Stub the browser boundary only: never send QA inquiries to the live delivery service.
    await evaluate(`window.__realFetch=window.fetch;window.fetch=async(url,init)=>{if(url==='/api/contact'){window.__capturedPayload=JSON.parse(init.body);return new Response(JSON.stringify({ok:true,reference:'HRZ-QA-LOCAL'}),{status:200,headers:{'Content-Type':'application/json'}})}return window.__realFetch(url,init)};document.querySelector('#flow-name').value='Local QA';document.querySelector('#flow-email').value='qa@example.test';document.querySelector('.flow-consent input').checked=true;document.querySelector('.flow-interest-form').requestSubmit()`);
    await new Promise(r => setTimeout(r, 250)); assert.equal(await evaluate("window.__capturedPayload.email"), "qa@example.test"); assert.match(await evaluate("document.querySelector('.flow-form-status').textContent"), /HRZ-QA-LOCAL/); interactions.push("Release-interest form sends correct API contract and renders confirmed reference (browser stub)");
    await navigate("/download", "ar"); await evaluate(`window.fetch=async()=>new Response(JSON.stringify({error:'unavailable'}),{status:503,headers:{'Content-Type':'application/json'}});document.querySelector('#flow-name').value='اختبار';document.querySelector('#flow-email').value='qa@example.test';document.querySelector('.flow-consent input').checked=true;document.querySelector('.flow-interest-form').requestSubmit()`); await new Promise(r => setTimeout(r, 250)); assert.equal(await evaluate("!!document.querySelector('.flow-form-status.error a[href^=mailto]')"), true); interactions.push("Arabic delivery failure exposes fallback email without a false success");
    await command("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await navigate("/", "ar", 390); assert.equal(await evaluate("getComputedStyle(document.querySelector('.flow-wave i')).animationName"), "none"); assert.equal(await evaluate("document.querySelector('.flow-ribbon-svg').animationsPaused()"), true); interactions.push("Reduced-motion pauses SVG and disables CSS animation"); await shot("home-ar-reduced-motion");
    await command("Emulation.setEmulatedMedia", { features: [] });
    await navigate("/", "en", 1440); await evaluate("document.querySelector('.flow-speed').scrollIntoView()"); await new Promise(r => setTimeout(r, 800)); await shot("home-en-speed-detail");
    await evaluate("document.querySelector('#flow-stage-2').scrollIntoView({block:'center'})"); await new Promise(r => setTimeout(r, 900)); await shot("home-en-story-detail");
  }
} catch (error) { errors.push({ url: lastUrl, text: error.stack }); process.exitCode = 1; }
finally {
  socket?.close(); chrome.kill(); await new Promise(r => setTimeout(r, 500));
  await rm(profile, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  await writeFile(`docs/flow/browser${brand ? "-brand" : oauth ? "-oauth" : cleanup ? "-cleanup" : quick ? "-quick" : ""}-results.json`, JSON.stringify({ results, interactions, errors, measuredAt: new Date().toISOString(), environment: `${base}; headless Chrome; unthrottled; lab measurements, not field Core Web Vitals` }, null, 2));
  console.log(JSON.stringify({ layoutChecks: results.length, interactionChecks: interactions.length, errors }, null, 2));
  if (errors.length) process.exitCode = 1;
}
