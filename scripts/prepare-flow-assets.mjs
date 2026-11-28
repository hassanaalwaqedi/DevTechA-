import sharp from "sharp";
import { readdir, stat, mkdir, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";

const source = process.argv[2];
if (!source) throw new Error("Pass the exact generated-image session directory.");
const assets = [
  ["dictation/01-speed", "Homepage / Faster than typing", "Saudi professional speaking at laptop, cinematic Riyadh office, landscape 16:9"],
  ["dictation/02-natural", "Homepage / Story stage 1", "Young Arab professional speaking naturally, warm office, vertical 4:5"],
  ["dictation/03-editing", "Homepage / Story stage 2", "Arab businesswoman at desk, negative space for overlays, vertical 4:5"],
  ["dictation/04-engineer", "Homepage / Story stage 3", "Arab software engineer at workstation, evening light, vertical 4:5"],
  ["dictation/05-language", "Homepage / Story stage 4", "Arabic-speaking professional in contemporary workplace, vertical 4:5"],
  ["professionals/06-executive", "Homepage / Executives card", "Saudi executive in his fifties, white thobe, window-side office portrait"],
  ["professionals/07-engineer", "Homepage / Engineers card", "Arab engineer with curly hair and glasses at workstation"],
  ["professionals/08-marketing", "Homepage / Marketers card", "Egyptian marketing professional with shoulder-length hair, cream blouse"],
  ["professionals/09-businesswoman", "Homepage / Business leaders card", "Gulf businesswoman in taupe hijab and black blazer"],
  ["professionals/10-founder", "Homepage / Entrepreneurs card", "Arab entrepreneur in navy overshirt near office window"],
  ["professionals/11-support", "Homepage / Support teams card", "Arab female support professional wearing headset at computer"],
  ["professionals/12-remote", "Homepage / Remote teams card", "Arab remote employee in linen shirt at sunlit home desk"],
  ["professionals/13-student", "Homepage / Students card", "Adult Arab student, age 23, campus library with laptop and notebook"],
  ["notetaker/14-meeting", "Notetaker / Dark meeting section", "Saudi professionals in contemporary meeting room, landscape 16:9"],
  ["notetaker/15-online", "Notetaker / Focus section", "Arab businesswoman attending online meeting, landscape 4:3"],
  ["notetaker/16-discussion", "Notetaker / Intelligence section", "Saudi executive listening attentively to discussion, landscape 4:3"],
  ["business/17-team", "Business / Hero photography", "Diverse Arab team collaborating in premium Riyadh office, landscape 16:9"],
  ["business/18-leadership", "Business / Productivity section", "Arab female business leader working with colleagues, landscape 4:3"],
  ["campaign/19-city", "Shared / Final cinematic CTA", "Arab professional walking through Riyadh in golden hour, ultra-wide, negative space left"],
  ["dictation/20-workday", "Homepage / Built around how you work", "Arab woman with dark bob reviewing report at quiet office desk, landscape 4:3"],
  ["notetaker/21-review", "Notetaker / Review notes section", "Arab remote employee reviewing meeting notes at sunlit home desk, landscape 4:3"],
  ["business/22-support", "Business / Support productivity section", "Arab support team at computers with headsets, candid, landscape 4:3"],
];
const files = await Promise.all((await readdir(source)).filter(x => x.endsWith(".png")).map(async file => ({ file: join(source, file), created: (await stat(join(source, file))).birthtimeMs })));
files.sort((a, b) => a.created - b.created);
if (files.length !== assets.length) throw new Error(`Expected ${assets.length} individual images; found ${files.length}. Wait for generation to finish.`);
const manifest = [];
for (let i = 0; i < assets.length; i++) {
  const [name, placement, subject] = assets[i];
  const output = `public/images/flow/${name}.webp`;
  await mkdir(dirname(output), { recursive: true });
  const metadata = await sharp(files[i].file).metadata();
  await sharp(files[i].file).resize({ width: name.includes("professionals") ? 750 : 1600, withoutEnlargement: true }).webp({ quality: 82 }).toFile(output);
  await sharp(files[i].file).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 78 }).toFile(output.replace(".webp", "-480.webp"));
  manifest.push({ file: output, mobile: output.replace(".webp", "-480.webp"), source: files[i].file, placement, width: metadata.width, height: metadata.height, bytes: (await stat(output)).size, prompt: `Use case: photorealistic-natural. Original premium editorial commercial photograph for HIRZEXA Flow. ${subject}. Fictional realistic adults, natural faces, realistic skin texture, warm neutral grading, cinematic depth of field. No text, logos, watermarks, or generated interfaces.`, tool: "built-in image_gen", illustrative: true });
}
await mkdir("public/images/flow/product", { recursive: true });
for (const [file, src] of [["dictation", "docs/engineering/assets/windows_dictation_d1_completed.png"], ["notetaker", "docs/notetaker/assets/windows_notetaker_p0_verified.png"]]) {
  await sharp(join("C:/Users/Hassan/Hirzexa-flow", src)).webp({ quality: 90 }).toFile(`public/images/flow/product/${file}.webp`);
}
const og = `<svg width="1200" height="630"><rect width="1200" height="630" fill="#FFF9F5"/><path d="M-50 520 Q200 220 500 470 T1300 370" fill="none" stroke="#F3B8D2" stroke-width="80"/><text x="90" y="120" font-family="Arial" font-size="28" fill="#18181B">HIRZEXA Flow</text><text x="90" y="280" font-family="Georgia" font-size="76" fill="#18181B">Speak naturally.</text><text x="90" y="370" font-family="Georgia" font-style="italic" font-size="76" fill="#18181B">Work effortlessly.</text></svg>`;
await sharp(Buffer.from(og)).png().toFile("public/images/flow/og.png");
await mkdir("docs/flow", { recursive: true });
await writeFile("docs/flow/asset-manifest.json", JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ photographs: manifest.length, webpBytes: manifest.reduce((s, x) => s + x.bytes, 0), screenshots: 2 }));
