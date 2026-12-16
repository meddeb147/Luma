// Cuts the website / social photos out of the owner's reference boards (LUMA_References),
// upscales them cleanly and writes optimised WebP files into website/public/.
// Only areas WITHOUT unverified claims ("100% natural", "dermatologically tested", "30 g"...),
// WITHOUT misspelled AI text and WITHOUT intimate body photography are used.
import path from 'node:path';
import fs from 'node:fs';
import sharp from 'sharp';
import { ROOT } from './render.mjs';

const REF = path.join(ROOT, 'LUMA_References');
const V = path.join(REF, 'LUMA_Website_Visual_Assets');
const PUB = path.join(ROOT, 'website', 'public');
const SRC = {
  hero: path.join(V, '01_LUMA_Hero_Concept.png'),
  system: path.join(V, '02_LUMA_Website_Visual_System.png'),
  mood: path.join(V, '03_LUMA_Instagram_and_Website_Moodboard.png'),
  layout: path.join(V, '04_LUMA_Brand_Layout_Concept.png'),
  kit: path.join(REF, 'Kit de marque naturel LUMA pastel-1.png'),
  b2: path.join(REF, 'Planche de marque LUMA naturelle et élégante-2.png'),
  b3: path.join(REF, 'Planche de marque LUMA _ confort naturel-3.png'),
  b4: path.join(REF, 'Planche de marque LUMA, fraîcheur naturelle en douceur-4.png'),
};

// [output (relative to public/), source, left, top, width, height, output width, usage]
export const CROPS = [
  // homepage
  ['images/hero-desktop.webp', 'hero', 500, 0, 1172, 941, 2200, 'Homepage hero, desktop (right side, text is HTML)'],
  ['images/hero-mobile.webp', 'hero', 560, 120, 1000, 821, 1200, 'Homepage hero, mobile'],
  ['images/hero-duo-wide.webp', 'hero', 520, 250, 1152, 691, 2000, 'Both products together, wide'],
  ['images/lifestyle-arm-raised.webp', 'system', 553, 400, 282, 290, 900, 'Brand lifestyle, underarm (homepage, underarm page)'],
  ['images/lifestyle-portrait.webp', 'layout', 1286, 0, 250, 444, 900, 'Brand lifestyle portrait (about page)'],
  ['images/botanical-pink-drop.webp', 'system', 842, 400, 180, 290, 700, 'Botanical detail, pink (homepage band)'],
  ['images/botanical-lavender.webp', 'system', 1334, 400, 202, 290, 700, 'Botanical detail, lavender'],
  ['images/botanical-pink-flowers.webp', 'system', 462, 700, 184, 198, 700, 'Botanical detail, pink flowers'],
  ['images/botanical-lavender-sprigs.webp', 'system', 654, 700, 182, 198, 700, 'Botanical detail, lavender sprigs'],
  ['images/bg-blossom-left.webp', 'layout', 0, 800, 205, 224, 600, 'Decorative background, blossoms'],
  ['images/bg-lavender-corner.webp', 'layout', 1366, 862, 170, 162, 600, 'Decorative background, lavender'],
  // products
  ['products/underarm-packshot.webp', 'hero', 530, 170, 500, 771, 1100, 'Underarm cream packshot (cards, product page, cart)'],
  ['products/intimate-packshot.webp', 'hero', 1060, 170, 560, 771, 1100, 'Intimate cream packshot (cards, product page, cart)'],
  ['products/underarm-open-cream.webp', 'hero', 712, 196, 300, 200, 1000, 'Underarm tube open, cream visible'],
  ['products/intimate-open-cream.webp', 'hero', 1078, 190, 300, 200, 1000, 'Intimate tube open, cream visible'],
  ['products/underarm-label-closeup.webp', 'hero', 718, 360, 290, 360, 900, 'Underarm packaging close-up (paper print)'],
  ['products/intimate-label-closeup.webp', 'hero', 1078, 340, 300, 380, 900, 'Intimate packaging close-up (paper print)'],
  ['products/caps-pink.webp', 'hero', 520, 540, 260, 280, 800, 'Removable pink cap'],
  ['products/caps-lavender.webp', 'hero', 1360, 500, 240, 290, 800, 'Removable lavender cap'],
  ['products/paperboard-texture.webp', 'b2', 0, 0, 0, 0, 0, 'Cardboard texture close-up (from earlier crop)'],
];

const SHARPEN = { sigma: 0.8, m1: 0.6, m2: 1.4 };

export async function run() {
  const log = [];
  for (const [out, src, l, t, w, h, ow, use] of CROPS) {
    const dst = path.join(PUB, out);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (!w) continue;
    await sharp(SRC[src]).extract({ left: l, top: t, width: w, height: h })
      .resize({ width: ow, kernel: 'lanczos3' }).sharpen(SHARPEN).webp({ quality: 84, effort: 5 }).toFile(dst);
    log.push([out, use]);
  }
  // earlier logo-free crops from the first reference boards
  const old = path.join(ROOT, 'brand', '06_photography', 'reference-crops');
  const extra = [
    ['products/paperboard-texture.webp', 'luma-ref-paperboard-tube-kraft.jpg', 'Paperboard tube material (packaging story)'],
    ['images/lifestyle-arm-raised-2.webp', 'luma-ref-lifestyle-arm-raised-a.jpg', 'Lifestyle, underarm (how-to-use page)'],
    ['products/tube-open-topdown.webp', 'luma-ref-tube-open-topdown.jpg', 'Open tube seen from above'],
  ];
  for (const [out, f, use] of extra) {
    const p = path.join(old, f);
    if (!fs.existsSync(p)) continue;
    await sharp(p).resize({ width: 1000, withoutEnlargement: false }).sharpen(SHARPEN).webp({ quality: 84 }).toFile(path.join(PUB, out));
    log.push([out, use]);
  }
  // Open Graph image
  await sharp(SRC.hero).extract({ left: 236, top: 0, width: 1436, height: 754 }).resize(1200, 630).jpeg({ quality: 86 }).toFile(path.join(PUB, 'images', 'og.jpg'));
  log.push(['images/og.jpg', 'Social sharing preview (Open Graph)']);
  fs.writeFileSync(path.join(ROOT, 'brand', '_tools', '.tmp', 'web-assets.json'), JSON.stringify(log, null, 1));
  console.log(`web assets: ${log.length} files`);
}
if (process.argv[1].endsWith('06_web_assets.mjs')) await run();
