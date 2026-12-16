// 3D renders of the paperboard push-up tubes (Three.js in headless Edge), composited on brand backgrounds.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { C, branch, sprig, flower } from './art.mjs';
import { DIM, PRODUCTS } from './03_packaging.mjs';
import { BRAND, TOOLS, getBrowser, closeBrowser, shot } from './render.mjs';

const OUT = path.join(BRAND, '06_photography', 'renders');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(TOOLS, decodeURIComponent(req.url.split('?')[0].split('#')[0]));
  if (!p.startsWith(TOOLS) || !fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const PORT = server.address().port;

const P = {
  underarm: { key: 'underarm', edge: C.blush },
  intimate: { key: 'intimate', edge: C.lavender },
};

async function render3d(out, w, h, cfg) {
  const b = await getBrowser();
  const page = await b.newPage({ viewport: { width: w, height: h } });
  page.on('pageerror', (e) => console.error('pageerror', e.message));
  await page.goto(`http://localhost:${PORT}/scene.html#${encodeURIComponent(JSON.stringify({ w, h, dim: DIM, ...cfg }))}`);
  await page.waitForFunction(() => window.__done === true, null, { timeout: 120000 });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await page.locator('canvas').screenshot({ path: out, omitBackground: true });
  await page.close();
  return out;
}

const b64 = (f) => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
const deco = (kind, w, h) => {
  const s = (inner) => `<svg viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;width:100%;height:100%">${inner}</svg>`;
  if (kind === 'blush') return s(branch(w * 0.1, h * 1.02, h * 0.55, 14, { stroke: '#fff', sw: 3, side: true, flowerFill: '#F4D3DC' }) + branch(w * 0.92, h * 1.02, h * 0.5, -18, { stroke: '#fff', sw: 3, flowerFill: '#F4D3DC' }) + flower(w * 0.86, h * 0.16, h * 0.05, 20, { stroke: '#fff', fill: '#F4D3DC', sw: 2.5 }));
  if (kind === 'lavender') return s(sprig(w * 0.1, h * 1.02, h * 0.62, 10, { stroke: '#fff', sw: 3, fill: '#D8CBE8', florets: 11 }) + sprig(w * 0.9, h * 1.02, h * 0.55, -12, { stroke: '#fff', sw: 3, fill: '#D8CBE8', florets: 10 }) + flower(w * 0.15, h * 0.18, h * 0.045, 20, { stroke: '#fff', fill: '#D8CBE8', sw: 2.5 }));
  return s(branch(w * 0.06, h * 1.02, h * 0.6, 12, { stroke: C.plum + '70', sw: 2.4, side: true, flowerFill: C.blush + '90' }) + sprig(w * 0.95, h * 1.02, h * 0.6, -10, { stroke: C.plum + '70', sw: 2.4, fill: C.lavender + '90', florets: 11 }));
};
// composite: coloured backdrop with soft light + deco + render
async function comp(out, w, h, render, bg, kind, { glow = '#FFFFFFB0' } = {}) {
  await shot(out, w, h, `<div class="bg"></div>${deco(kind, w, h)}<img src="${b64(render)}">`,
    `.bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%, ${glow} 0%, ${bg} 62%), ${bg}}
     .bg::after{content:'';position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(transparent,#0000000d)}
     img{position:absolute;inset:0;width:100%;height:100%}`);
}

const front = { cam: [0, 60, 380], target: [0, 40, 0], fov: 22 };
const jobs = [];
for (const k of ['underarm', 'intimate']) {
  const p = P[k], bg = k === 'underarm' ? C.blush : C.lavender;
  // packshot closed, coloured background (square)
  jobs.push(async () => { const r = await render3d(path.join(OUT, 'transparent', `luma-${k}-closed.png`), 1600, 1600, { ...front, items: [{ ...p, state: 'closed' }] }); await comp(path.join(OUT, `luma-${k}-packshot.jpg`), 1600, 1600, r, bg, k === 'underarm' ? 'blush' : 'lavender'); await comp(path.join(OUT, `luma-${k}-packshot-cream.jpg`), 1600, 1600, r, C.cream, 'cream'); });
  // front / side / back mockups on cream
  for (const [view, turn] of [['front', 0], ['side', Math.PI / 2], ['back', -(0.78 - 0.3) * (DIM.wrapW / (Math.PI * DIM.d)) * Math.PI * 2]]) {
    jobs.push(async () => { const r = await render3d(path.join(OUT, 'transparent', `luma-${k}-${view}.png`), 1200, 1500, { cam: [0, 52, 330], target: [0, 44, 0], fov: 22, items: [{ ...p, state: 'closed', turn: view === 'back' ? -turn : turn }] }); await comp(path.join(OUT, '..', '..', '05_packaging', 'mockups', `luma-${k}-${view}.jpg`), 1200, 1500, r, C.cream, 'none'); });
  }
  // open, cap beside, 3/4 high angle
  jobs.push(async () => { const r = await render3d(path.join(OUT, 'transparent', `luma-${k}-open.png`), 1600, 1600, { cam: [40, 170, 330], target: [12, 28, 0], fov: 24, items: [{ ...p, state: 'open', pos: [-14, 0, 0], cap: { pos: [44, 0, 24], ry: -0.3127 * Math.PI * 2 + 0.5 } }] }); await comp(path.join(OUT, `luma-${k}-open.jpg`), 1600, 1600, r, bg, k === 'underarm' ? 'blush' : 'lavender'); });
  // top-down: cream surface inside the tube
  jobs.push(async () => { const r = await render3d(path.join(OUT, 'transparent', `luma-${k}-topdown.png`), 1600, 1600, { cam: [0, 330, 40], target: [0, 60, 0], fov: 22, key: [-120, 300, 60], items: [{ ...p, state: 'open', cap: { pos: [400, 0, 0] } }] }); await comp(path.join(OUT, `luma-${k}-topdown.jpg`), 1600, 1600, r, bg, 'none'); });
  // cap & rim close-up
  jobs.push(async () => { const r = await render3d(path.join(OUT, 'transparent', `luma-${k}-closeup.png`), 1600, 1200, { cam: [0, 175, 120], target: [0, 70, 0], fov: 26, items: [{ ...p, state: 'open', cap: { pos: [36, 0, -20], ry: -0.3127 * Math.PI * 2 + 0.4 } }] }); await comp(path.join(OUT, `luma-${k}-closeup.jpg`), 1600, 1200, r, bg, 'none'); });
}
// hero duo: both upright, caps beside them
jobs.push(async () => {
  const r = await render3d(path.join(OUT, 'transparent', 'luma-duo-hero.png'), 2400, 1500, { cam: [0, 88, 430], target: [0, 34, 0], fov: 22,
    items: [{ ...P.underarm, state: 'open', pos: [-30, 0, 0], turn: 0.18, cap: { pos: [-92, 0, 22], ry: -0.3127 * Math.PI * 2 + 0.4 } },
            { ...P.intimate, state: 'open', pos: [30, 0, 0], turn: -0.18, cap: { pos: [92, 0, 22], ry: -0.3127 * Math.PI * 2 - 0.4 } }] });
  await comp(path.join(OUT, 'luma-duo-hero.jpg'), 2400, 1500, r, C.cream, 'cream', { glow: '#FFFFFFD0' });
});
jobs.push(async () => {
  const r = await render3d(path.join(OUT, 'transparent', 'luma-duo-closed.png'), 1600, 1600, { cam: [0, 70, 420], target: [0, 40, 0], fov: 22,
    items: [{ ...P.underarm, state: 'closed', pos: [-27, 0, 0], turn: 0.2 }, { ...P.intimate, state: 'closed', pos: [27, 0, 0], turn: -0.2 }] });
  await comp(path.join(OUT, 'luma-duo-closed.jpg'), 1600, 1600, r, C.cream, 'cream');
});

const only = process.argv[2];
for (const [i, j] of jobs.entries()) { if (only && String(i) !== only) continue; await j(); process.stdout.write('.'); }
await closeBrowser();
server.close();
console.log('\nmockups done');
