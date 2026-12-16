// Paperboard push-up tube — label wraps, cap, dielines (vector PDF + PNG textures).
// Dimensions are EXAMPLES until the tube supplier confirms the real ones.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C, emblem } from './art.mjs';
import { patterns } from './02_identity.mjs';
import { BRAND, FONT_CSS, TOOLS, getBrowser, closeBrowser } from './render.mjs';

const OUT = path.join(BRAND, '05_packaging');

export const DIM = { d: 45, h: 75, neck: 13, neckD: 42.6, capD: 45, capH: 22, overlap: 6, bleed: 3 };
DIM.wrapW = Math.round((Math.PI * DIM.d + DIM.overlap) * 10) / 10; // 147.4
DIM.capW = Math.round((Math.PI * DIM.capD + DIM.overlap) * 10) / 10;

export const PRODUCTS = {
  underarm: {
    key: 'underarm', bg: C.blush, deep: C.blushDeep, pat: 'blush', tint: '#F4D3DC',
    en: 'Underarm Cream', fr: 'Crème pour les aisselles', ar: 'كريم للإبطين',
    use: 'For underarms only · Aisselles uniquement · للإبطين فقط',
    warnFR: '[Précautions spécifiques à fournir par l’évaluateur de sécurité]. Usage externe. Ne pas appliquer sur une peau lésée ou irritée. En cas d’irritation, cesser l’utilisation.',
    warnAR: '[التحذيرات الخاصة يحدّدها مقيّم السلامة]. للاستعمال الخارجي. لا يُوضع على جلد مجروح أو متهيّج. عند حدوث تهيّج، أوقفي الاستعمال.',
  },
  intimate: {
    key: 'intimate', bg: C.lavender, deep: C.lavDeep, pat: 'lavender', tint: '#D8CBE8',
    en: 'Intimate Freshness Cream', fr: 'Crème fraîcheur intime', ar: 'كريم الانتعاش الحميم',
    use: 'External use only · Usage externe uniquement · للاستعمال الخارجي فقط',
    warnFR: 'Usage externe uniquement, sur les zones approuvées : [ZONES À PRÉCISER PAR L’ÉVALUATEUR DE SÉCURITÉ]. Ne pas appliquer à l’intérieur du vagin, sur l’entrée du vagin ni sur les muqueuses. En cas d’irritation, cesser l’utilisation. Odeur inhabituelle, démangeaisons, douleur ou pertes : consulter un professionnel de santé.',
    warnAR: 'للاستعمال الخارجي فقط، على المناطق المعتمدة: [يحدّدها مقيّم السلامة]. لا يُوضع داخل المهبل ولا على فتحته ولا على الأغشية المخاطية. عند حدوث تهيّج، أوقفي الاستعمال. في حال رائحة غير معتادة أو حكّة أو ألم أو إفرازات، استشيري مختصًّا في الصحة.',
  },
};

const svgPat = (p, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w * 9} ${h * 9}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">${patterns[p.pat](w * 9, h * 9, p.key === 'underarm' ? 5 : 9)}</svg>`;
const em = (c, size) => `<svg viewBox="0 0 100 100" style="width:${size}mm;height:${size}mm;display:block;margin:0 auto">${emblem(c, 3.4)}</svg>`;

// body wrap: front panel centred at 30% of width, info panel centred at 78%
export function bodyLabel(p, { guides = false } = {}) {
  const W = DIM.wrapW, H = DIM.h, b = DIM.bleed;
  const fx = W * 0.3, bx = W * 0.78;
  return `<div class="lab" style="width:${W + 2 * b}mm;height:${H + 2 * b}mm;background:${p.bg}">
   ${svgPat(p, W + 2 * b, H + 2 * b)}
   <div class="front" style="left:${b + fx - 23}mm;top:${b + 7}mm;width:46mm;height:${H - 14}mm">
     ${em(C.plum, 11)}
     <div class="wm">LUMA</div>
     <div class="pn">${p.en}</div>
     <div class="fr">${p.fr}</div>
     <div class="ar" dir="rtl">${p.ar}</div>
     <div class="use">${p.use.split(' · ').join('<br>')}</div>
     <div class="net">℮ <span class="ph">[ — ] g</span></div>
   </div>
   <div class="back" style="left:${b + bx - 25}mm;top:${b + 4}mm;width:50mm;height:${H - 8}mm">
     <div class="bh">LUMA · ${p.en}</div>
     <div class="row"><b>Mode d’emploi</b> <span class="ph">[Mode d’emploi approuvé par le fabricant / évaluateur de sécurité]</span></div>
     <div class="row ar" dir="rtl"><b>طريقة الاستعمال</b> <span class="ph">[تُضاف بعد موافقة المخبر]</span></div>
     <div class="row"><b>Ingrédients (INCI)</b> <span class="ph">[LISTE INCI COMPLÈTE À FOURNIR PAR LE LABORATOIRE]</span></div>
     <div class="row"><b>Précautions</b> ${p.warnFR.replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>')}</div>
     <div class="row ar" dir="rtl"><b>تحذيرات</b> ${p.warnAR.replace(/\[([^\]]+)\]/g, '<span class="ph">[$1]</span>')}</div>
     <div class="foot"><span class="ph">[Fabricant / personne responsable · adresse]</span><span class="ph">Lot [—] · EXP [—]</span><span class="pao"><svg viewBox="0 0 24 24" width="5.5mm"><path d="M5 8h14l-1.5 12h-11Z" fill="none" stroke="${C.plum}" stroke-width="1.2"/><path d="M6 8c0-3 3-4 6-4s6 1 6 4" fill="none" stroke="${C.plum}" stroke-width="1.2"/><text x="12" y="17" font-size="5.5" text-anchor="middle" fill="${C.plum}" font-family="Manrope" font-weight="700">[?]M</text></svg></span></div>
   </div>
   ${guides ? guideLayer(W, H, b, [fx, bx]) : ''}
  </div>`;
}

export function capLabel(p, { guides = false } = {}) {
  const W = DIM.capW, H = DIM.capH, b = DIM.bleed;
  return `<div class="lab" style="width:${W + 2 * b}mm;height:${H + 2 * b}mm;background:${p.bg}">
   ${svgPat(p, W + 2 * b, H + 2 * b)}
   <div class="capband" style="left:${b + W * 0.3 - 18}mm;top:${b + H / 2 - 5}mm;width:36mm">LUMA</div>
   <div class="capband" style="left:${b + W * 0.78 - 18}mm;top:${b + H / 2 - 5}mm;width:36mm">LUMA</div>
   ${guides ? guideLayer(W, H, b, []) : ''}
  </div>`;
}

export function capTop(p, { guides = false } = {}) {
  const D = DIM.capD, b = DIM.bleed;
  return `<div class="lab disc" style="width:${D + 2 * b}mm;height:${D + 2 * b}mm;background:${p.bg};border-radius:50%">
   ${svgPat(p, D + 2 * b, D + 2 * b)}
   <div class="medal" style="left:${b + 6}mm;top:${b + 6}mm;width:${D - 12}mm;height:${D - 12}mm">${em(C.plum, 10)}<div class="wm" style="font-size:9.5mm">LUMA</div><div class="pn" style="font-size:3.4mm">${p.en}</div></div>
   ${guides ? `<div style="position:absolute;left:${b}mm;top:${b}mm;width:${D}mm;height:${D}mm;border:.25mm solid #E5007E;border-radius:50%"></div>` : ''}
  </div>`;
}

function guideLayer(W, H, b, panels) {
  return `<div class="g-trim" style="left:${b}mm;top:${b}mm;width:${W}mm;height:${H}mm"></div>
   <div class="g-safe" style="left:${b + 3}mm;top:${b + 3}mm;width:${W - 6}mm;height:${H - 6}mm"></div>
   <div class="g-glue" style="left:${b + W - DIM.overlap}mm;top:${b}mm;width:${DIM.overlap}mm;height:${H}mm"></div>
   ${panels.map((x) => `<div class="g-c" style="left:${b + x}mm;top:${b}mm;height:${H}mm"></div>`).join('')}`;
}

export const LABEL_CSS = `
.lab{position:relative;overflow:hidden;font-family:Manrope;color:${C.plum}}
.front{position:absolute;background:${C.cream};border-radius:23mm 23mm 6mm 6mm;text-align:center;padding:5mm 3mm 3mm;display:flex;flex-direction:column;align-items:center;box-shadow:0 0 0 .5mm #fff inset}
.wm{font:500 12mm/1 'Cormorant Garamond';letter-spacing:.16em;margin:.5mm 0 1.5mm .16em}
.pn{font:600 4.6mm/1.05 'Cormorant Garamond';margin-bottom:1.4mm}
.fr{font:500 2.3mm/1.25 Manrope;letter-spacing:.04em}
.ar{font-family:'IBM Plex Sans Arabic'}
.front .ar{font:600 2.8mm/1.5 'IBM Plex Sans Arabic';margin-top:.6mm}
.use{margin-top:auto;font:700 1.95mm/1.45 Manrope;letter-spacing:.05em;text-transform:uppercase;border-top:.2mm solid ${C.plum}55;padding-top:1.4mm}
.net{font:600 2.4mm Manrope;margin-top:1.2mm}
.ph{color:#9A4A6A;font-style:italic}
.back{position:absolute;background:${C.cream}F2;border-radius:3mm;padding:2.6mm 3mm;font-size:1.72mm;line-height:1.32;display:flex;flex-direction:column;gap:.9mm}
.back .bh{font:600 3.2mm 'Cormorant Garamond';border-bottom:.2mm solid ${C.plum}55;padding-bottom:.8mm}
.back b{font-weight:700;text-transform:uppercase;letter-spacing:.04em;font-size:1.6mm}
.back .ar{font-size:1.9mm;line-height:1.45}
.foot{margin-top:auto;display:flex;gap:2mm;align-items:center;justify-content:space-between;font-size:1.55mm;border-top:.2mm solid ${C.plum}55;padding-top:.8mm}
.capband{position:absolute;text-align:center;font:500 7mm/10mm 'Cormorant Garamond';letter-spacing:.2em;background:${C.cream};border-radius:5mm;height:10mm}
.medal{position:absolute;background:${C.cream};border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.g-trim,.g-safe,.g-glue,.g-c{position:absolute}.g-trim{border:.25mm solid #E5007E}.g-safe{border:.2mm dashed #00A0E0}.g-glue{background:repeating-linear-gradient(45deg,#E5007E22 0 1mm,transparent 1mm 2mm);border-left:.2mm dashed #E5007E}.g-c{border-left:.2mm dotted #00A0E0}
`;

async function page(html, wmm, hmm, outBase, { pdf = true, pxPerMm = 20 } = {}) {
  const b = await getBrowser();
  const pg = await b.newPage({ viewport: { width: Math.ceil(wmm * pxPerMm), height: Math.ceil(hmm * pxPerMm) }, deviceScaleFactor: 1 });
  const doc = `<!doctype html><html><head><meta charset="utf-8"><style>${FONT_CSS}*{box-sizing:border-box;margin:0;padding:0}html{font-size:1mm}body{background:transparent}${LABEL_CSS}
  .zoom{zoom:${pxPerMm / (96 / 25.4)}}</style></head><body><div class="zoom">${html}</div></body></html>`;
  const tmp = path.join(TOOLS, '.tmp', 'lab.html');
  fs.mkdirSync(path.dirname(tmp), { recursive: true });
  fs.writeFileSync(tmp, doc);
  await pg.goto(pathToFileURL(tmp).href);
  await pg.evaluate(() => document.fonts.ready);
  fs.mkdirSync(path.dirname(outBase), { recursive: true });
  await pg.screenshot({ path: outBase + '.png', omitBackground: true });
  if (pdf) {
    // vector print file at exact size (no zoom)
    fs.writeFileSync(tmp, doc.replace(/\.zoom\{zoom:[^}]+\}/, ''));
    await pg.goto(pathToFileURL(tmp).href);
    await pg.evaluate(() => document.fonts.ready);
    await pg.pdf({ path: outBase + '.pdf', width: `${wmm}mm`, height: `${hmm}mm`, printBackground: true, pageRanges: '1' });
  }
  // editable HTML source
  fs.writeFileSync(outBase + '.html', doc.replace(/url\(file:[^)]+\/files\//g, 'url(fonts/'));
  await pg.close();
}

export async function run() {
  const b = DIM.bleed;
  for (const p of Object.values(PRODUCTS)) {
    const dir = path.join(OUT, p.key);
    // print files with guides (dieline) and without (artwork)
    await page(bodyLabel(p), DIM.wrapW + 2 * b, DIM.h + 2 * b, path.join(dir, 'print', `luma-${p.key}-body-wrap`));
    await page(bodyLabel(p, { guides: true }), DIM.wrapW + 2 * b, DIM.h + 2 * b, path.join(dir, 'dieline', `luma-${p.key}-body-wrap-DIELINE`));
    await page(capLabel(p), DIM.capW + 2 * b, DIM.capH + 2 * b, path.join(dir, 'print', `luma-${p.key}-cap-wrap`));
    await page(capLabel(p, { guides: true }), DIM.capW + 2 * b, DIM.capH + 2 * b, path.join(dir, 'dieline', `luma-${p.key}-cap-wrap-DIELINE`));
    await page(capTop(p), DIM.capD + 2 * b, DIM.capD + 2 * b, path.join(dir, 'print', `luma-${p.key}-cap-top`));
    await page(capTop(p, { guides: true }), DIM.capD + 2 * b, DIM.capD + 2 * b, path.join(dir, 'dieline', `luma-${p.key}-cap-top-DIELINE`));
    // hi-res textures for 3D (no bleed is cropped later by UV)
    await page(bodyLabel(p), DIM.wrapW + 2 * b, DIM.h + 2 * b, path.join(TOOLS, '.tex', `${p.key}-body`), { pdf: false, pxPerMm: 28 });
    await page(capLabel(p), DIM.capW + 2 * b, DIM.capH + 2 * b, path.join(TOOLS, '.tex', `${p.key}-cap`), { pdf: false, pxPerMm: 28 });
    await page(capTop(p), DIM.capD + 2 * b, DIM.capD + 2 * b, path.join(TOOLS, '.tex', `${p.key}-top`), { pdf: false, pxPerMm: 28 });
  }
  await closeBrowser();
  console.log('packaging done', DIM);
}
if (process.argv[1].endsWith('03_packaging.mjs')) await run();
