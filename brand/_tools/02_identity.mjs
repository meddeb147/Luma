import path from 'node:path';
import { C, flower, branch, sprig, bud, leaf, pattern } from './art.mjs';
import { ICONS, iconSvg } from './icons.mjs';
import { BRAND, write, shot, closeBrowser } from './render.mjs';
import { logos } from './01_logo.mjs';

const svg = (w, h, inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${inner}</svg>`;

// ---------- botanical illustration set
const B = path.join(BRAND, '03_illustrations');
const motifs = {
  'blossom-line': svg(400, 400, flower(200, 200, 150, 10, { stroke: C.plum, sw: 3 })),
  'blossom-blush': svg(400, 400, flower(200, 200, 150, 10, { stroke: C.plum, fill: C.blush, center: C.plum, sw: 3 })),
  'blossom-lavender': svg(400, 400, flower(200, 200, 150, 10, { stroke: C.plum, fill: C.lavender, center: C.plum, sw: 3 })),
  'branch-line': svg(400, 600, branch(200, 580, 520, 0, { stroke: C.plum, sw: 3, side: true })),
  'branch-blush': svg(400, 600, branch(200, 580, 520, 0, { stroke: C.plum, sw: 3, side: true, flowerFill: C.blush, leafFill: C.sage })),
  'sprig-lavender': svg(300, 600, sprig(150, 590, 560, 0, { stroke: C.plum, fill: C.lavender, sw: 3, florets: 11 })),
  'sprig-line': svg(300, 600, sprig(150, 590, 560, 0, { stroke: C.plum, sw: 3, florets: 11 })),
  'bud-line': svg(300, 300, bud(150, 230, 80, 0, { stroke: C.plum, sw: 3 })),
  'leaf-sage': svg(300, 400, leaf(150, 380, 340, 0, { stroke: C.plum, fill: C.sage, sw: 3 })),
};
for (const [k, s] of Object.entries(motifs)) write(path.join(B, 'svg', `luma-${k}.svg`), s);

// patterns (seamless horizontally) — used on the tube wraps
export const patterns = {
  blush: (w, h, seed = 7) => pattern(w, h, seed, { stroke: '#FFFFFF', fills: [C.blushDeep + '55', 'none', '#F4D3DC'], leafFill: 'none', cell: 150, sw: 2.2 }),
  lavender: (w, h, seed = 11) => pattern(w, h, seed, { stroke: '#FFFFFF', fills: [C.lavDeep + '55', 'none', '#D8CBE8'], sprigs: true, cell: 150, sw: 2.2 }),
  creamLine: (w, h, seed = 3) => pattern(w, h, seed, { stroke: C.plum + '40', fills: ['none'], cell: 190, sw: 1.6 }),
};
write(path.join(B, 'svg', 'luma-pattern-blush.svg'), svg(1200, 800, patterns.blush(1200, 800), C.blush));
write(path.join(B, 'svg', 'luma-pattern-lavender.svg'), svg(1200, 800, patterns.lavender(1200, 800), C.lavender));
write(path.join(B, 'svg', 'luma-pattern-cream.svg'), svg(1200, 800, patterns.creamLine(1200, 800), C.cream));

// ---------- icon set
const I = path.join(BRAND, '04_icons');
for (const k of Object.keys(ICONS)) write(path.join(I, 'svg', `luma-icon-${k}.svg`), iconSvg(k, { stroke: C.plum }));

const run = async () => {
  for (const [k, s] of Object.entries(motifs)) {
    const [, w, h] = s.match(/viewBox="0 0 (\d+) (\d+)"/);
    await shot(path.join(B, 'png', `luma-${k}.png`), +w * 2, +h * 2, s.replace(/width="\d+" height="\d+"/, `width="${w * 2}" height="${h * 2}"`), '', { transparent: true });
  }
  for (const p of ['blush', 'lavender', 'cream']) {
    await shot(path.join(B, 'png', `luma-pattern-${p}.png`), 2400, 1600, `<img src="data:image/svg+xml;base64,${Buffer.from(svg(1200, 800, patterns[p === 'cream' ? 'creamLine' : p](1200, 800), C[p])).toString('base64')}" width="2400" height="1600">`);
  }

  await shot(path.join(B, 'luma-illustration-sheet.png'), 1800, 920, `
   <h1>LUMA — Botanical illustration set</h1><p>Original fine-line motifs · drawn as vectors · for packaging, web and social</p>
   <div class="g">${Object.values(motifs).map((s) => `<div class="c">${s}</div>`).join('')}</div>
   <div class="pats"><div style="background:${C.blush}">${svg(560, 260, patterns.blush(560, 260))}</div><div style="background:${C.lavender}">${svg(560, 260, patterns.lavender(560, 260))}</div><div style="background:${C.cream}">${svg(560, 260, patterns.creamLine(560, 260))}</div></div>`,
  `body{background:${C.cream};padding:50px;font-family:Manrope;color:${C.plum}}h1{font:500 50px 'Cormorant Garamond'}p{margin:6px 0 26px;font-size:18px}
   .g{display:grid;grid-template-columns:repeat(9,1fr);gap:14px;height:360px}.c{background:#fff;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:14px}.c svg{width:100%;height:100%}
   .pats{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:30px}.pats div{height:300px;border-radius:14px;overflow:hidden}.pats svg{width:100%;height:100%}`);

  await shot(path.join(I, 'luma-icon-sheet.png'), 1600, 800, `<h1>LUMA — Line icons</h1><div class="g">${Object.keys(ICONS).map((k) => `<div class="c">${iconSvg(k, { size: 56, stroke: C.plum })}<span>${k}</span></div>`).join('')}</div>`,
    `body{background:${C.cream};padding:50px;font-family:Manrope;color:${C.plum}}h1{font:500 48px 'Cormorant Garamond';margin-bottom:24px}.g{display:grid;grid-template-columns:repeat(10,1fr);gap:14px}.c{background:#fff;border-radius:14px;height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}span{font-size:14px}`);

  // ---------- colour + typography guide
  const G = path.join(BRAND, '02_colors_typography');
  const sw = [['Warm cream', C.cream, 'Main background · packaging base', C.plum], ['Dusty blush', C.blush, 'Signature accent · Underarm Cream', C.plum], ['Soft lavender', C.lavender, 'Intimate Freshness Cream accent', C.plum], ['Botanical sage', C.sage, 'Natural secondary accent', C.plum], ['Deep plum', C.plum, 'Logo · headings · key text', C.cream], ['Warm charcoal', C.charcoal, 'Body copy', C.cream]];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(' · ');
  await shot(path.join(G, 'luma-colors-typography.png'), 1800, 1020, `
   <div class="hd">${logos.horizontal(C.plum)}<span>Brand guide · colour &amp; type</span></div>
   <div class="sw">${sw.map(([n, h, r, t]) => `<div style="background:${h};color:${t}"><b>${n}</b><span>${h}</span><span>RGB ${rgb(h)}</span><i>${r}</i></div>`).join('')}</div>
   <div class="ty">
    <div><small>HEADINGS · Cormorant Garamond 500/600</small><div class="se">A gentler kind of everyday care.</div><div class="se2">Aa Bb Cc — 0123456789</div></div>
    <div><small>BODY &amp; UI · Manrope 400/500/600</small><div class="sa">Thoughtful personal care for the moments that make you feel comfortable in your own skin.</div><div class="sa2">Aa Bb Cc — 0123456789 · BUTTON LABEL</div></div>
    <div dir="rtl"><small>العربية · Amiri (عناوين) + IBM Plex Sans Arabic (نصوص)</small><div class="ar">راحتكِ، بلمسةٍ طبيعيّة.</div><div class="ar2">عناية شخصية مدروسة للّحظات التي تجعلكِ مرتاحة في بشرتكِ.</div></div>
   </div>
   <div class="rules"><b>Rules</b> · Plum text on cream/blush/lavender passes WCAG AA · never set body text in blush or lavender · minimum body size 16 px on mobile · no ultra-thin weights · generous white space</div>`,
  `body{background:#fff;padding:60px;color:${C.plum};font-family:Manrope}.hd{display:flex;align-items:center;justify-content:space-between}.hd svg{height:90px}.hd span{font-size:22px;letter-spacing:.08em;text-transform:uppercase}
   .sw{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin:40px 0}.sw div{height:380px;border-radius:16px;padding:22px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;font-size:16px;border:1px solid #0001}.sw b{font:600 30px 'Cormorant Garamond'}.sw i{font-style:normal;opacity:.8;margin-top:8px}
   .ty{display:grid;grid-template-columns:1fr 1fr 1fr;gap:40px}small{font-size:13px;letter-spacing:.12em;opacity:.7}.se{font:500 54px/1.05 'Cormorant Garamond';margin:14px 0}.se2{font:600 30px 'Cormorant Garamond'}.sa{font:400 22px/1.55 Manrope;color:${C.charcoal};margin:14px 0}.sa2{font:600 18px Manrope;letter-spacing:.04em}
   .ar{font:700 50px/1.4 Amiri;margin:14px 0}.ar2{font:400 22px/1.7 'IBM Plex Sans Arabic';color:${C.charcoal}}.rules{margin-top:50px;padding:24px;border-radius:14px;background:${C.cream};font-size:18px;line-height:1.6}`);
  await closeBrowser();
  console.log('identity done');
};
if (process.argv[1].endsWith('02_identity.mjs')) await run();
