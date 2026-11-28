import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
const dir = "public/brand/v2";
await mkdir(dir, { recursive: true });
// Vector reconstruction of the supplied monochrome reference; no font dependency.
const mark = `<rect width="182" height="177" rx="48" fill="#0b0b0b"/><g stroke="#fff" stroke-width="21" stroke-linecap="round"><path d="M41 120L65 70"/><path d="M76 117L103 62"/><path d="M110 111L139 54"/></g>`;
const letters = `<g fill="#0b0b0b"><path d="M276 50h15v25h34V50h15v67h-15V89h-34v28h-15zM363 50h15v67h-15z"/><path fill-rule="evenodd" d="M401 50h37q26 0 26 22 0 15-16 20l19 25h-19l-17-23h-15v23h-15zm15 13v18h21q12 0 12-9t-12-9z"/><path d="M480 50h63v12l-43 42h44v13h-65v-12l43-42h-42zM565 50h59v13h-44v13h40v13h-40v15h45v13h-60zM643 50h19l17 22 17-22h19l-27 33 28 34h-19l-18-23-18 23h-19l28-34z"/><path fill-rule="evenodd" d="M747 50h17l31 67h-17l-6-14h-34l-6 14h-17zm8 17-11 24h22z"/></g>`;
const svg = (body, viewBox) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>`;
const icon = svg(mark, "0 0 182 177");
const logo = svg(`${mark}<path d="M228 36v98" stroke="#bdbdbd" stroke-width="3"/>${letters}`, "0 0 800 177");
await writeFile(`${dir}/hirzexa-mark.svg`, icon);
await writeFile(`${dir}/hirzexa-logo.svg`, logo);
await sharp(Buffer.from(icon)).resize(512,512,{fit:"contain",background:"#ffffff"}).png().toFile(`${dir}/hirzexa-mark.png`);
await sharp(Buffer.from(logo)).resize(800,177).flatten({background:"#ffffff"}).png().toFile(`${dir}/hirzexa-email.png`);
for (const size of [32,180,192,512]) await sharp(Buffer.from(icon)).resize(size,size,{fit:"contain",background:"#ffffff"}).png().toFile(`${dir}/icon-${size}.png`);
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#fff9f5"/><g transform="translate(100 145) scale(1.2)">${mark}<path d="M228 36v98" stroke="#bdbdbd" stroke-width="3"/>${letters}</g><text x="100" y="450" font-family="Arial,sans-serif" font-size="54" fill="#202020">Flow</text><text x="100" y="508" font-family="Arial,sans-serif" font-size="26" fill="#505050">Voice. Writing. Meeting intelligence.</text></svg>`)).png().toFile(`${dir}/social-card.png`);
