// LUMA — original botanical line-art + logo generator (pure SVG strings).
// Every motif here is drawn from code, so it is original artwork owned by LUMA.

export const C = {
  cream: '#F6EFE7', blush: '#E9B9C5', lavender: '#B9A4D2', sage: '#A9B59A', plum: '#594B51', charcoal: '#302B2D',
  blushDeep: '#C9879A', lavDeep: '#8E77AE', sageDeep: '#7F8C70', paper: '#FBF7F2',
};

const f = (n) => Math.round(n * 100) / 100;

// seeded random
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// pointed petal from origin along +Y (upwards = negative y), length L, width w
function petalD(L, w, tip = 0.85) {
  return `M0 0 C${f(w)} ${f(-L * 0.25)} ${f(w * 0.8)} ${f(-L * tip)} 0 ${f(-L)} C${f(-w * 0.8)} ${f(-L * tip)} ${f(-w)} ${f(-L * 0.25)} 0 0Z`;
}
// rounded petal (blossom)
function roundPetalD(L, w) {
  return `M0 0 C${f(w * 1.1)} ${f(-L * 0.3)} ${f(w * 1.05)} ${f(-L * 1.02)} 0 ${f(-L * 0.9)} C${f(-w * 1.05)} ${f(-L * 1.02)} ${f(-w * 1.1)} ${f(-L * 0.3)} 0 0Z`;
}

export function flower(x, y, r, rot = 0, o = {}) {
  const n = o.petals || 5, fill = o.fill || 'none', stroke = o.stroke || C.plum, sw = o.sw ?? r * 0.045;
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  for (let i = 0; i < n; i++) {
    s += `<path d="${roundPetalD(r, r * 0.42)}" transform="rotate(${f((360 / n) * i)})" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`;
    // petal vein
    s += `<path d="M0 ${f(-r * 0.22)} Q${f(r * 0.04)} ${f(-r * 0.5)} 0 ${f(-r * 0.68)}" transform="rotate(${f((360 / n) * i)})" fill="none" stroke="${stroke}" stroke-width="${f(sw * 0.6)}" stroke-linecap="round" opacity=".7"/>`;
  }
  s += `<circle r="${f(r * 0.17)}" fill="${o.center || stroke}" stroke="${stroke}" stroke-width="${f(sw * 0.7)}"/>`;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + 0.3;
    s += `<circle cx="${f(Math.cos(a) * r * 0.3)}" cy="${f(Math.sin(a) * r * 0.3)}" r="${f(r * 0.035)}" fill="${stroke}"/>`;
  }
  return s + '</g>';
}

export function leaf(x, y, L, rot, o = {}) {
  const stroke = o.stroke || C.plum, fill = o.fill || 'none', sw = o.sw ?? L * 0.04;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="${petalD(L, L * 0.3, 0.8)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}" stroke-linejoin="round"/><path d="M0 0 Q${f(L * 0.05)} ${f(-L * 0.5)} 0 ${f(-L * 0.9)}" fill="none" stroke="${stroke}" stroke-width="${f(sw * 0.7)}" stroke-linecap="round"/></g>`;
}

function bezPoint(p0, p1, p2, t) {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
}
function bezAngle(p0, p1, p2, t) {
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI + 90;
}

// curved stem with alternating leaves, ending in a flower (or bud)
export function branch(x, y, len, rot, o = {}) {
  const stroke = o.stroke || C.plum, sw = o.sw ?? len * 0.012, bend = o.bend ?? 0.25;
  const p0 = [0, 0], p1 = [len * bend, -len * 0.5], p2 = [0, -len];
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  s += `<path d="M0 0 Q${f(p1[0])} ${f(p1[1])} 0 ${f(-len)}" fill="none" stroke="${stroke}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
  const nLeaves = o.leaves ?? 4;
  for (let i = 0; i < nLeaves; i++) {
    const t = 0.18 + (i / nLeaves) * 0.62;
    const [px, py] = bezPoint(p0, p1, p2, t);
    const a = bezAngle(p0, p1, p2, t);
    const side = i % 2 ? 1 : -1;
    s += leaf(px, py, len * (0.2 - i * 0.02), a + side * 48, { stroke, fill: o.leafFill || 'none', sw: sw * 0.9 });
  }
  if (o.end !== 'none') {
    if (o.end === 'bud') s += bud(0, -len, len * 0.13, 0, { stroke, fill: o.flowerFill || 'none', sw: sw * 0.9 });
    else s += flower(0, -len, len * 0.17, o.flowerRot ?? 12, { stroke, fill: o.flowerFill || 'none', center: o.center, sw: sw * 0.9 });
  }
  // side flower
  if (o.side) {
    const [px, py] = bezPoint(p0, p1, p2, 0.55);
    const a = bezAngle(p0, p1, p2, 0.55);
    const ex = px + Math.cos(((a - 90 + 45) * Math.PI) / 180) * len * 0.28;
    const ey = py + Math.sin(((a - 90 + 45) * Math.PI) / 180) * len * 0.28;
    s += `<path d="M${f(px)} ${f(py)} Q${f((px + ex) / 2 + len * 0.05)} ${f((py + ey) / 2)} ${f(ex)} ${f(ey)}" fill="none" stroke="${stroke}" stroke-width="${f(sw * 0.8)}" stroke-linecap="round"/>`;
    s += flower(ex, ey, len * 0.11, 30, { stroke, fill: o.flowerFill || 'none', center: o.center, sw: sw * 0.8 });
  }
  return s + '</g>';
}

export function bud(x, y, r, rot, o = {}) {
  const stroke = o.stroke || C.plum, fill = o.fill || 'none', sw = o.sw ?? r * 0.06;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="${petalD(r * 1.6, r * 0.7, 0.7)}" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/><path d="${petalD(r * 1.2, r * 0.5, 0.7)}" transform="rotate(-28)" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/><path d="${petalD(r * 1.2, r * 0.5, 0.7)}" transform="rotate(28)" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw)}"/></g>`;
}

// lavender-style sprig: stem with paired florets toward the top
export function sprig(x, y, len, rot, o = {}) {
  const stroke = o.stroke || C.plum, sw = o.sw ?? len * 0.011, fill = o.fill || 'none';
  const p0 = [0, 0], p1 = [len * (o.bend ?? 0.12), -len * 0.5], p2 = [0, -len];
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">`;
  s += `<path d="M0 0 Q${f(p1[0])} ${f(p1[1])} 0 ${f(-len)}" fill="none" stroke="${stroke}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
  // two narrow leaves at the base
  const [lx, ly] = bezPoint(p0, p1, p2, 0.22);
  s += leaf(lx, ly, len * 0.28, bezAngle(p0, p1, p2, 0.22) - 22, { stroke, sw: sw * 0.9 });
  s += leaf(lx, ly, len * 0.24, bezAngle(p0, p1, p2, 0.22) + 26, { stroke, sw: sw * 0.9 });
  const n = o.florets || 9;
  for (let i = 0; i < n; i++) {
    const t = 0.5 + (i / n) * 0.5;
    const [px, py] = bezPoint(p0, p1, p2, t);
    const a = bezAngle(p0, p1, p2, t);
    const sz = len * 0.055 * (1 - i / (n * 1.6));
    for (const side of [-1, 1]) {
      s += `<ellipse cx="${f(px + side * sz * 0.8)}" cy="${f(py)}" rx="${f(sz * 0.55)}" ry="${f(sz)}" transform="rotate(${f(a + side * 30)} ${f(px + side * sz * 0.8)} ${f(py)})" fill="${fill}" stroke="${stroke}" stroke-width="${f(sw * 0.8)}"/>`;
    }
  }
  return s + '</g>';
}

// LUMA emblem: a rising sun cradled by petals — "luma" = light.
// drawn in a 100×100 box, centred at (50,50)
export function emblem(color = C.plum, sw = 3.2) {
  // half sun on the horizon, five slender petal-rays fanning out from it
  const cx = 50, cy = 72, R = 13;
  const petals = [-64, -32, 0, 32, 64].map((a, i) => {
    const L = i === 2 ? 34 : i === 1 || i === 3 ? 29 : 22;
    const rad = ((a - 90) * Math.PI) / 180;
    const x = cx + Math.cos(rad) * (R + 4.5), y = cy + Math.sin(rad) * (R + 4.5);
    return `<path d="${petalD(L, L * 0.2, 0.8)}" transform="translate(${f(x)} ${f(y)}) rotate(${a})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  }).join('');
  return `<g>${petals}<path d="M${cx - R} ${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy}" fill="none" stroke="${color}" stroke-width="${sw}"/><path d="M14 ${cy} H86" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"/><circle cx="${cx}" cy="${cy - 5}" r="3" fill="${color}"/></g>`;
}

// Pattern of branches/flowers in a w×h tile, wrapping horizontally (seamless tube wrap)
export function pattern(w, h, seed, o = {}) {
  const r = rng(seed);
  const stroke = o.stroke || C.plum, fills = o.fills || ['none'];
  const cell = o.cell || 150;
  let s = '';
  const items = [];
  for (let gy = 0; gy < h + cell; gy += cell * 0.8) {
    for (let gx = 0; gx < w; gx += cell) {
      const x = gx + (r() - 0.5) * cell * 0.6 + ((gy / (cell * 0.8)) % 2) * cell * 0.5;
      const y = gy + (r() - 0.5) * cell * 0.4;
      const k = r();
      const rot = (r() - 0.5) * 90;
      const fill = fills[Math.floor(r() * fills.length)];
      items.push({ x, y, k, rot, fill, sz: 0.75 + r() * 0.5 });
    }
  }
  for (const it of items) {
    for (const dx of [0, -w, w]) {
      const x = it.x + dx;
      if (x < -cell * 1.5 || x > w + cell * 1.5) continue;
      if (it.k < 0.4) s += branch(x, it.y + cell * 0.5, cell * 0.95 * it.sz, it.rot, { stroke, flowerFill: it.fill, leafFill: o.leafFill || 'none', center: stroke, sw: o.sw, side: it.k < 0.15 });
      else if (it.k < 0.7) s += flower(x, it.y, cell * 0.2 * it.sz, it.rot, { stroke, fill: it.fill, center: stroke, sw: o.sw });
      else if (o.sprigs) s += sprig(x, it.y + cell * 0.45, cell * 0.85 * it.sz, it.rot * 0.6, { stroke, fill: it.fill, sw: o.sw });
      else s += leaf(x, it.y, cell * 0.3 * it.sz, it.rot * 2, { stroke, fill: o.leafFill || 'none', sw: o.sw });
    }
  }
  return s;
}
