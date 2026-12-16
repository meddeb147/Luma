// Shared helpers: render HTML/SVG to PNG/JPG with headless Edge, brand fonts, text→path.
import { chromium } from 'playwright-core';
import opentype from 'opentype.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const TOOLS = path.dirname(fileURLToPath(import.meta.url));
export const BRAND = path.resolve(TOOLS, '..');
export const ROOT = path.resolve(BRAND, '..');
const FS = path.join(TOOLS, 'node_modules/@fontsource');
const u = (p) => pathToFileURL(path.join(FS, p)).href;

export const FONT_CSS = `
@font-face{font-family:'Cormorant Garamond';font-weight:400;src:url(${u('cormorant-garamond/files/cormorant-garamond-latin-400-normal.woff2')})}
@font-face{font-family:'Cormorant Garamond';font-weight:500;src:url(${u('cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff2')})}
@font-face{font-family:'Cormorant Garamond';font-weight:600;src:url(${u('cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2')})}
@font-face{font-family:'Cormorant Garamond';font-style:italic;font-weight:500;src:url(${u('cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2')})}
@font-face{font-family:'Manrope';font-weight:400;src:url(${u('manrope/files/manrope-latin-400-normal.woff2')})}
@font-face{font-family:'Manrope';font-weight:500;src:url(${u('manrope/files/manrope-latin-500-normal.woff2')})}
@font-face{font-family:'Manrope';font-weight:600;src:url(${u('manrope/files/manrope-latin-600-normal.woff2')})}
@font-face{font-family:'Manrope';font-weight:700;src:url(${u('manrope/files/manrope-latin-700-normal.woff2')})}
@font-face{font-family:'Amiri';font-weight:400;src:url(${u('amiri/files/amiri-arabic-400-normal.woff2')})}
@font-face{font-family:'Amiri';font-weight:700;src:url(${u('amiri/files/amiri-arabic-700-normal.woff2')})}
@font-face{font-family:'IBM Plex Sans Arabic';font-weight:400;src:url(${u('ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2')})}
@font-face{font-family:'IBM Plex Sans Arabic';font-weight:600;src:url(${u('ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-600-normal.woff2')})}
`;

let browser;
export async function getBrowser() {
  if (!browser) browser = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'] });
  return browser;
}
export async function closeBrowser() { if (browser) await browser.close(); browser = null; }

// body: inner HTML; css: extra CSS. Writes PNG (or JPG if out ends with .jpg)
export async function shot(out, w, h, body, css = '', { transparent = false, wait = 0 } = {}) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${FONT_CSS}
  *{box-sizing:border-box;margin:0;padding:0}html,body{width:${w}px;height:${h}px;overflow:hidden;${transparent ? 'background:transparent' : ''}}${css}</style></head><body>${body}</body></html>`;
  const tmp = path.join(TOOLS, '.tmp', `p${Math.random().toString(36).slice(2)}.html`);
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  fs.writeFileSync(tmp, html);
  await page.goto(pathToFileURL(tmp).href);
  await page.evaluate(() => document.fonts.ready);
  if (wait) await page.waitForTimeout(wait);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const jpg = out.endsWith('.jpg');
  await page.screenshot({ path: out, type: jpg ? 'jpeg' : 'png', quality: jpg ? 90 : undefined, omitBackground: transparent });
  await page.close();
  fs.unlinkSync(tmp);
  return out;
}

const fontCache = {};
export function font(name) {
  const map = {
    serif500: 'cormorant-garamond/files/cormorant-garamond-latin-500-normal.woff',
    serif600: 'cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff',
    serifIt: 'cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff',
    sans600: 'manrope/files/manrope-latin-600-normal.woff',
    sans500: 'manrope/files/manrope-latin-500-normal.woff',
  };
  if (!fontCache[name]) {
    const buf = fs.readFileSync(path.join(FS, map[name]));
    fontCache[name] = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return fontCache[name];
}

// text → outlined SVG path, centred on x, baseline y. tracking in em.
export function textPath(str, fontName, size, x, y, { tracking = 0, anchor = 'middle' } = {}) {
  const fo = font(fontName);
  const scale = size / fo.unitsPerEm;
  let width = 0;
  const glyphs = fo.stringToGlyphs(str);
  glyphs.forEach((g, i) => { width += g.advanceWidth * scale + (i < glyphs.length - 1 ? tracking * size : 0); });
  let cx = anchor === 'middle' ? x - width / 2 : anchor === 'end' ? x - width : x;
  let d = '';
  glyphs.forEach((g) => { d += g.getPath(cx, y, size).toPathData(2); cx += g.advanceWidth * scale + tracking * size; });
  return { d, width };
}

export function write(p, s) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); return p; }
