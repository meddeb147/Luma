import path from 'node:path';
import { C, emblem } from './art.mjs';
import { BRAND, textPath, write, shot, closeBrowser } from './render.mjs';

const OUT = path.join(BRAND, '01_logo');

export function wordmark(color, x, y, size) {
  const t = textPath('LUMA', 'serif500', size, x, y, { tracking: 0.16 });
  return { svg: `<path d="${t.d}" fill="${color}"/>`, width: t.width };
}
export function tagline(color, x, y, size) {
  const t = textPath('Your comfort, naturally.', 'serifIt', size, x, y, { tracking: 0.01 });
  return `<path d="${t.d}" fill="${color}"/>`;
}

export const logos = {
  stacked: (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 420"><g transform="translate(220 -4) scale(1.6)">${emblem(c, 2.6)}</g>${wordmark(c, 300, 300, 150).svg}${tagline(c, 300, 372, 40)}</svg>`,
  stackedNoTag: (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 330"><g transform="translate(220 -4) scale(1.6)">${emblem(c, 2.6)}</g>${wordmark(c, 300, 300, 150).svg}</svg>`,
  horizontal: (c) => { const w = wordmark(c, 190, 128, 140); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.ceil(190 + w.width + 20)} 170"><g transform="translate(10 0) scale(1.55)">${emblem(c, 2.4)}</g>${w.svg.replace('<path', '<path transform="translate(' + (w.width / 2) + ' 0)"')}</svg>`; },
  wordmark: (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 140">${wordmark(c, 260, 120, 150).svg}</svg>`,
  icon: (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${emblem(c, 3.2)}</svg>`,
  iconBadge: (c, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="${bg}"/><circle cx="100" cy="100" r="88" fill="none" stroke="${c}" stroke-width="1.5" opacity=".5"/><g transform="translate(40 32) scale(1.2)">${emblem(c, 3)}</g></svg>`,
};

const colors = { plum: C.plum, cream: C.cream, white: '#FFFFFF', blush: C.blushDeep, lavender: C.lavDeep };

if (process.argv[1].endsWith('01_logo.mjs')) {
  for (const [cn, c] of Object.entries(colors)) {
    for (const k of ['stacked', 'stackedNoTag', 'horizontal', 'wordmark', 'icon']) {
      write(path.join(OUT, 'svg', `luma-${k}-${cn}.svg`), logos[k](c));
    }
  }
  write(path.join(OUT, 'svg', 'luma-badge-cream.svg'), logos.iconBadge(C.plum, C.cream));
  write(path.join(OUT, 'svg', 'luma-badge-blush.svg'), logos.iconBadge(C.plum, C.blush));
  write(path.join(OUT, 'svg', 'luma-badge-lavender.svg'), logos.iconBadge(C.plum, C.lavender));
  write(path.join(OUT, 'svg', 'luma-badge-plum.svg'), logos.iconBadge(C.cream, C.plum));

  // transparent PNG exports
  const png = async (name, svg, w, h) => shot(path.join(OUT, 'png', name + '.png'), w, h, svg.replace('<svg ', `<svg width="${w}" height="${h}" `), '', { transparent: true });
  for (const [cn, c] of Object.entries(colors)) {
    await png(`luma-stacked-${cn}`, logos.stacked(c), 1800, 1260);
    const hz = logos.horizontal(c); const vb = hz.match(/viewBox="0 0 (\d+) (\d+)"/);
    await png(`luma-horizontal-${cn}`, hz, Math.round(vb[1] * 5), Math.round(vb[2] * 5));
    await png(`luma-wordmark-${cn}`, logos.wordmark(c), 1560, 420);
    await png(`luma-icon-${cn}`, logos.icon(c), 1000, 1000);
  }
  for (const b of ['cream', 'blush', 'lavender', 'plum']) await png(`luma-badge-${b}`, logos.iconBadge(b === 'plum' ? C.cream : C.plum, C[b]), 1080, 1080);

  // logo sheet
  const cell = (svg, bg, label, fg = C.plum) => `<div class="c" style="background:${bg}"><div class="l">${svg}</div><span style="color:${fg}">${label}</span></div>`;
  await shot(path.join(OUT, 'luma-logo-sheet.png'), 1800, 1300, `
  <h1>LUMA — Logo suite</h1>
  <div class="g">
   ${cell(logos.stacked(C.plum), C.cream, 'Primary · stacked · plum on cream')}
   ${cell(logos.stacked(C.cream), C.plum, 'Reversed · cream on plum', C.cream)}
   ${cell(logos.horizontal(C.plum), C.blush, 'Horizontal · on blush')}
   ${cell(logos.horizontal(C.plum), C.lavender, 'Horizontal · on lavender')}
   ${cell(logos.wordmark(C.plum), '#fff', 'Wordmark only')}
   ${cell(logos.icon(C.plum), C.cream, 'Emblem · rising sun &amp; petals')}
  </div>`, `body{background:#efe7de;font-family:Manrope;padding:50px}h1{font:500 52px 'Cormorant Garamond';color:${C.plum};margin-bottom:30px}
  .g{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}.c{height:520px;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px}
  .l{width:78%;height:360px;display:flex;align-items:center;justify-content:center}.l svg{max-width:100%;max-height:100%}span{font-size:20px;letter-spacing:.04em}`);
  await closeBrowser();
  console.log('logos done');
}
