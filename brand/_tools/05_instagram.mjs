// Instagram system: profile picture, 9-post grid (4:5), story templates, highlight covers, profile concept.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { C, branch, sprig, flower, emblem } from './art.mjs';
import { iconSvg } from './icons.mjs';
import { logos } from './01_logo.mjs';
import { patterns } from './02_identity.mjs';
import { BRAND, shot, closeBrowser } from './render.mjs';

const OUT = path.join(BRAND, '07_instagram');
const R = path.join(BRAND, '..', 'website', 'public'); // photos cropped from the owner's reference boards
const img = (p) => pathToFileURL(path.join(R, p)).href;
const svg = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0;width:100%;height:100%">${inner}</svg>`;
const em = (c, s) => `<svg viewBox="0 0 100 100" style="width:${s}px;height:${s}px">${emblem(c, 3)}</svg>`;

const CSS = `body{font-family:Manrope;color:${C.plum};position:relative;overflow:hidden}
.ser{font-family:'Cormorant Garamond';font-weight:500}.it{font-style:italic}
.ar{font-family:'IBM Plex Sans Arabic';direction:rtl}.ars{font-family:Amiri;direction:rtl;font-weight:700}
.full{position:absolute;inset:0}.full img{width:100%;height:100%;object-fit:cover}
.tag{position:absolute;font:600 22px Manrope;letter-spacing:.18em;text-transform:uppercase}
.handle{position:absolute;bottom:44px;left:0;right:0;text-align:center;font:600 20px Manrope;letter-spacing:.24em;opacity:.75}
.c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:90px}`;

const W = 1080, H = 1350;
const HANDLE = '@luma.tn'; // ⚠️ placeholder handle — replace with the real account name

const posts = [
  // 1 product hero — underarm
  ['01-underarm-hero', `<div class="full"><img src="${img('products/underarm-packshot.webp')}" style="object-position:50% 40%"></div>
    <div class="tag" style="top:60px;left:0;right:0;text-align:center;color:${C.plum}">Underarm Cream</div>
    <div class="handle" style="color:${C.plum}">AISSELLES UNIQUEMENT · للإبطين فقط</div>`],
  // 2 brand quote
  ['02-quote-comfort', `${svg(W, H, branch(90, 1400, 420, 18, { stroke: C.plum + '88', sw: 2.6, side: true, flowerFill: C.blush }) + sprig(1000, 1400, 400, -14, { stroke: C.plum + '88', sw: 2.6, fill: C.lavender, florets: 11 }))}
    <div class="c">${em(C.plum, 120)}<div class="ser it" style="font-size:104px;line-height:1.05;margin:40px 0 30px">Your comfort,<br>naturally.</div>
    <div class="ser" style="font-size:44px;opacity:.8">Votre confort, naturellement.</div><div class="ars" style="font-size:46px;margin-top:14px;opacity:.8">راحتكِ، بلمسةٍ طبيعيّة.</div></div>`, C.cream],
  // 3 product hero — intimate
  ['03-intimate-hero', `<div class="full"><img src="${img('products/intimate-packshot.webp')}" style="object-position:50% 40%"></div>
    <div class="tag" style="top:60px;left:0;right:0;text-align:center">Intimate Freshness Cream</div>
    <div class="handle">USAGE EXTERNE UNIQUEMENT · للاستعمال الخارجي فقط</div>`],
  // 4 texture
  ['04-lavender', `<div class="full"><img src="${img('images/botanical-lavender-sprigs.webp')}"></div>
    <div style="position:absolute;left:60px;bottom:60px;background:#F6EFE7e6;border-radius:999px;padding:16px 30px;font:600 22px Manrope;letter-spacing:.14em">LAVANDE · خزامى</div>`],
  // 5 education — two products, two uses
  ['05-two-uses', `<div class="c" style="justify-content:flex-start;padding-top:110px"><div class="ser" style="font-size:78px;line-height:1.05">Deux soins,<br>deux usages.</div><div class="ars" style="font-size:44px;margin:16px 0 50px">عنايتان، واستعمالان.</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px;width:100%">
     ${[['Underarm Cream', C.blush, 'Aisselles uniquement', 'للإبطين فقط', 'underarm'], ['Intimate Freshness Cream', C.lavender, 'Peau externe de la zone intime · zones approuvées', 'للاستعمال الخارجي فقط', 'lotus']].map(([n, c, fr, ar, ic]) => `
      <div style="background:${c};border-radius:36px;padding:46px 30px;display:flex;flex-direction:column;align-items:center;gap:18px;min-height:600px">
        <div style="width:110px;height:110px;border-radius:50%;background:${C.cream};display:flex;align-items:center;justify-content:center">${iconSvg(ic, { size: 60, stroke: C.plum })}</div>
        <div class="ser" style="font-size:46px;line-height:1.05">${n}</div><div style="font:600 25px/1.4 Manrope">${fr}</div><div class="ar" style="font:600 28px 'IBM Plex Sans Arabic'">${ar}</div></div>`).join('')}
    </div><div style="margin-top:36px;font:600 24px Manrope">Ne les intervertissez pas.</div></div>`, C.cream],
  // 6 botanical detail
  ['06-botanical', `<div class="full" style="background:${C.blush}">${svg(W, H, patterns.blush(W, H, 21))}</div>
    <div class="c"><div style="width:520px;height:520px;border-radius:50%;background:${C.cream};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 30px 60px -30px #594b5155">
    ${em(C.plum, 130)}<div class="ser" style="font-size:96px;letter-spacing:.16em;margin-top:10px">LUMA</div></div></div>`],
  // 7 packaging story
  ['07-packaging', `<div class="full"><img src="${img('products/underarm-open-cream.webp')}" style="object-position:50% 30%"></div>
    <div style="position:absolute;left:50px;right:50px;bottom:50px;background:#F6EFE7f0;border-radius:36px;padding:40px 46px">
     <div class="ser" style="font-size:58px;line-height:1.05;margin-bottom:18px">Un tube en carton,<br>pensé pour la main.</div>
     <div style="display:flex;gap:16px;flex-wrap:wrap;font:600 22px Manrope">${['Tube carton', 'Capuchon amovible', 'Fond push-up'].map((x) => `<span style="border:1.5px solid ${C.plum};border-radius:999px;padding:10px 20px">${x}</span>`).join('')}</div></div>`],
  // 8 ingredient transparency
  ['08-transparency', `${svg(W, H, flower(860, 230, 120, 10, { stroke: C.plum + '88', fill: C.lavender, center: C.plum, sw: 2.5 }) + flower(170, 1150, 100, 30, { stroke: C.plum + '88', fill: C.blush, center: C.plum, sw: 2.5 }))}
    <div class="c" style="align-items:flex-start;text-align:left;padding:110px">
     <div style="font:600 24px Manrope;letter-spacing:.2em;margin-bottom:24px">TRANSPARENCE</div>
     <div class="ser" style="font-size:84px;line-height:1.02;margin-bottom:34px">Ce qu’il y a dedans,<br>en toutes lettres.</div>
     <div style="font:500 32px/1.5 Manrope;color:${C.charcoal};max-width:820px">La liste INCI complète de chaque crème sera publiée dès la validation finale de la formule par le laboratoire.</div>
     <div class="ar" style="font:500 32px/1.7 'IBM Plex Sans Arabic';color:${C.charcoal};max-width:820px;margin-top:20px;align-self:stretch;text-align:right">ستُنشر قائمة المكوّنات الكاملة فور اعتماد التركيبة.</div></div>`, C.cream],
  // 9 duo / coming soon
  ['09-duo-soon', `<div class="full"><img src="${img('images/hero-mobile.webp')}" style="object-position:50% 50%"></div>
    <div class="tag" style="top:70px;left:0;right:0;text-align:center">Bientôt · قريبًا</div>
    <div class="handle">LUMA · Your comfort, naturally.</div>`],
];

// Stories (1080×1920)
const SW = 1080, SH = 1920;
const stories = [
  ['story-01-launch', `<div class="full"><img src="${img('images/hero-mobile.webp')}" style="object-position:50% 50%"></div>
    <div style="position:absolute;top:150px;left:0;right:0;text-align:center"><div style="color:${C.plum}">${logos.stackedNoTag(C.plum).replace('<svg', '<svg style="width:420px"')}</div></div>
    <div style="position:absolute;bottom:200px;left:80px;right:80px;text-align:center"><div class="ser it" style="font-size:72px">Your comfort, naturally.</div><div style="margin-top:30px;font:600 28px Manrope;letter-spacing:.2em">BIENTÔT · قريبًا</div></div>`],
  ['story-02-question', `${svg(SW, SH, branch(110, 1990, 520, 14, { stroke: C.plum + '88', sw: 3, side: true, flowerFill: C.blush }) + sprig(980, 1990, 500, -10, { stroke: C.plum + '88', sw: 3, fill: C.lavender, florets: 11 }))}
    <div class="c" style="justify-content:flex-start;padding-top:260px">${em(C.plum, 140)}<div class="ser" style="font-size:92px;line-height:1.05;margin:40px 0 20px">Une question ?</div><div class="ars" style="font-size:60px">عندكِ سؤال؟</div>
    <div style="margin-top:80px;width:820px;height:300px;border-radius:40px;background:#fff;border:2px dashed ${C.plum}55;display:flex;align-items:center;justify-content:center;font:500 30px Manrope;opacity:.7">[ zone du sticker « Questions » ]</div>
    <div style="margin-top:40px;font:500 30px/1.5 Manrope">Nous répondons avec discrétion.</div></div>`, C.cream],
  ['story-03-external-use', `<div class="full" style="background:${C.lavender}">${svg(SW, SH, patterns.lavender(SW, SH, 31))}</div>
    <div class="c"><div style="background:${C.cream};border-radius:48px;padding:80px 70px;width:900px">
     ${iconSvg('alert', { size: 90, stroke: C.plum })}<div class="ser" style="font-size:70px;line-height:1.08;margin:30px 0 24px">Intimate Freshness Cream</div>
     <div style="font:700 36px/1.4 Manrope;letter-spacing:.04em">USAGE EXTERNE UNIQUEMENT</div><div class="ar" style="font:700 40px 'IBM Plex Sans Arabic';margin-top:12px">للاستعمال الخارجي فقط</div>
     <div style="font:500 30px/1.55 Manrope;margin-top:36px;color:${C.charcoal}">Jamais à l’intérieur du vagin, sur son entrée ni sur les muqueuses. En cas d’irritation, cessez l’utilisation.</div></div></div>`],
  ['story-04-how-it-works', `<div class="c" style="justify-content:flex-start;padding-top:200px"><div class="ser" style="font-size:88px;line-height:1.05">Le tube push-up</div><div class="ars" style="font-size:56px;margin:14px 0 60px">أنبوب الدفع</div>
    ${[['1', 'Retirez le capuchon', 'انزعي الغطاء'], ['2', 'Poussez doucement le fond', 'ادفعي القاعدة بلطف'], ['3', 'Refermez après usage', 'أغلقيه بعد الاستعمال']].map(([n, f, a]) => `
     <div style="display:flex;align-items:center;gap:36px;width:860px;background:#fff;border-radius:36px;padding:40px 46px;margin-bottom:28px;text-align:left">
      <div style="flex:none;width:96px;height:96px;border-radius:50%;background:${C.plum};color:#fff;font:700 44px Manrope;display:flex;align-items:center;justify-content:center">${n}</div>
      <div><div style="font:600 40px Manrope">${f}</div><div class="ar" style="font:500 36px 'IBM Plex Sans Arabic';text-align:left;margin-top:6px">${a}</div></div></div>`).join('')}
    <div style="margin-top:30px;font:500 26px Manrope;opacity:.75">Mode d’emploi complet : sur la fiche produit, dès validation.</div></div>`, C.blush],
  ['story-05-new-post', `<div class="full" style="background:${C.cream}">${svg(SW, SH, patterns.creamLine(SW, SH, 41))}</div>
    <div style="position:absolute;top:180px;left:0;right:0;text-align:center;font:600 30px Manrope;letter-spacing:.24em">NOUVEAU POST · منشور جديد</div>
    <div style="position:absolute;left:140px;right:140px;top:300px;height:1000px;border-radius:40px;border:3px dashed ${C.plum}66;display:flex;align-items:center;justify-content:center;font:500 30px Manrope;opacity:.7">[ déposez ici l’aperçu du post ]</div>
    <div style="position:absolute;bottom:250px;left:0;right:0;text-align:center">${em(C.plum, 110)}<div class="ser it" style="font-size:56px">Your comfort, naturally.</div></div>`],
];

// Launch campaign visuals + product announcement templates (1080×1350)
const campaign = [
  ['launch-01-duo', `<div class="full"><img src="${img('images/hero-duo-wide.webp')}" style="object-position:50% 60%"></div>
    <div style="position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(#F6EFE7,#F6EFE700)"></div>
    <div class="c" style="justify-content:flex-start;padding-top:80px">${em(C.plum, 90)}<div class="ser" style="font-size:96px;line-height:1">Bientôt chez vous</div><div class="ars" style="font-size:48px;margin-top:10px">قريبًا بين يديكِ</div></div>`],
  ['launch-02-countdown', `<div class="full" style="background:${C.blush}">${svg(W, H, patterns.blush(W, H, 51))}</div>
    <div class="c"><div style="background:${C.cream};border-radius:48px;padding:80px 70px;width:860px">${em(C.plum, 110)}
      <div style="font:600 26px Manrope;letter-spacing:.24em;margin:20px 0">LANCEMENT · الإطلاق</div>
      <div class="ser" style="font-size:150px;line-height:1">J – [ _ ]</div>
      <div class="ser it" style="font-size:52px;margin-top:20px">Your comfort, naturally.</div></div></div>`],
  ['announce-underarm', `<div class="full"><img src="${img('products/underarm-packshot.webp')}" style="object-position:50% 35%"></div>
    <div style="position:absolute;left:50px;right:50px;bottom:50px;background:#F6EFE7f2;border-radius:36px;padding:40px 46px">
     <div style="font:600 22px Manrope;letter-spacing:.2em;margin-bottom:10px">NOUVEAU · جديد</div>
     <div class="ser" style="font-size:66px;line-height:1">LUMA Underarm Cream</div>
     <div style="font:500 28px Manrope;margin-top:14px">Pour les aisselles uniquement · للإبطين فقط</div></div>`],
  ['announce-intimate', `<div class="full"><img src="${img('products/intimate-packshot.webp')}" style="object-position:50% 35%"></div>
    <div style="position:absolute;left:50px;right:50px;bottom:50px;background:#F6EFE7f2;border-radius:36px;padding:40px 46px">
     <div style="font:600 22px Manrope;letter-spacing:.2em;margin-bottom:10px">NOUVEAU · جديد</div>
     <div class="ser" style="font-size:60px;line-height:1">LUMA Intimate Freshness Cream</div>
     <div style="font:500 28px Manrope;margin-top:14px">Usage externe uniquement · للاستعمال الخارجي فقط</div></div>`],
];

const iconOr = (ic, o) => (ic === 'emblem' ? `<svg viewBox="0 0 100 100" style="width:${o.size}px;height:${o.size}px">${emblem(o.stroke, 2.4)}</svg>` : iconSvg(ic, o));
const highlights = [['Produits', 'المنتجات', 'tube', C.blush], ['Utilisation', 'الاستعمال', 'hand', C.lavender], ['Ingrédients', 'المكوّنات', 'leaf', C.sage], ['Livraison', 'التوصيل', 'truck', C.blush], ['FAQ', 'أسئلة', 'chat', C.lavender], ['LUMA', 'قصّتنا', 'emblem', C.cream]];

export async function run() {
  // profile picture
  await shot(path.join(OUT, 'profile', 'luma-profile-picture.png'), 1080, 1080, `<div class="full" style="background:${C.cream};display:flex;flex-direction:column;align-items:center;justify-content:center">${em(C.plum, 360)}<div class="ser" style="font-size:150px;letter-spacing:.16em;margin:-10px 0 0 .16em">LUMA</div></div>`, CSS);
  for (const [name, body, bg] of posts) await shot(path.join(OUT, 'feed', `luma-post-${name}.jpg`), W, H, `<div class="full" style="background:${bg || C.cream}"></div>${body}`, CSS);
  for (const [name, body, bg] of campaign) await shot(path.join(OUT, 'campaign', `luma-${name}.jpg`), W, H, `<div class="full" style="background:${bg || C.cream}"></div>${body}`, CSS);
  for (const [name, body, bg] of stories) await shot(path.join(OUT, 'stories', `luma-${name}.jpg`), SW, SH, `<div class="full" style="background:${bg || C.cream}"></div>${body}`, CSS);
  for (const [fr, ar, ic, bg] of highlights) {
    const slug = fr.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    await shot(path.join(OUT, 'highlights', `luma-highlight-${slug}.jpg`), SW, SH, `<div class="full" style="background:${bg};display:flex;align-items:center;justify-content:center"><div style="width:560px;height:560px;border-radius:50%;background:${C.cream};border:4px solid ${C.plum}22;display:flex;align-items:center;justify-content:center">${iconOr(ic, { size: 260, stroke: C.plum, sw: 1.2 })}</div></div>`, CSS);
  }
  // profile concept (phone screen) + grid preview
  const feed = posts.map(([n]) => pathToFileURL(path.join(OUT, 'feed', `luma-post-${n}.jpg`)).href);
  const hl = highlights.map(([fr, ar, ic, bg]) => `<div style="text-align:center;width:120px"><div style="width:110px;height:110px;border-radius:50%;border:2px solid #ddd;padding:5px;margin:0 auto"><div style="width:100%;height:100%;border-radius:50%;background:${bg};display:flex;align-items:center;justify-content:center"><div style="width:62px;height:62px;border-radius:50%;background:${C.cream};display:flex;align-items:center;justify-content:center">${iconOr(ic, { size: 34, stroke: C.plum })}</div></div></div><div style="font:500 19px Manrope;margin-top:8px;color:#222">${fr}</div></div>`).join('');
  await shot(path.join(OUT, 'profile', 'luma-instagram-profile-concept.png'), 1080, 2200, `
   <div style="background:#fff;position:absolute;inset:0;color:#111;font-family:Manrope">
    <div style="padding:40px 40px 0;display:flex;align-items:center;justify-content:center;font:700 34px Manrope">${HANDLE}</div>
    <div style="display:flex;align-items:center;gap:60px;padding:40px">
     <div style="width:200px;height:200px;border-radius:50%;padding:6px;background:linear-gradient(45deg,${C.blush},${C.lavender})"><img src="${pathToFileURL(path.join(OUT, 'profile', 'luma-profile-picture.png')).href}" style="width:100%;height:100%;border-radius:50%;border:5px solid #fff"></div>
     <div style="display:flex;gap:60px;font:500 26px Manrope;text-align:center">${[['9', 'publications'], ['—', 'abonnés'], ['—', 'suivi(e)s']].map(([a, b]) => `<div><b style="font-size:36px;display:block">${a}</b>${b}</div>`).join('')}</div></div>
    <div style="padding:0 40px;font:400 26px/1.5 Manrope"><b>LUMA</b><br>Soins déodorants doux · aisselles &amp; intime externe 🌸<br>Your comfort, naturally. · راحتكِ، بلمسةٍ طبيعيّة<br>Tube en carton · Tunisie 🇹🇳<br><span style="color:#00376b">luma.tn [lien à confirmer]</span></div>
    <div style="display:flex;gap:14px;padding:30px 40px"><div style="flex:1;background:${C.plum};color:#fff;border-radius:14px;text-align:center;padding:16px;font:600 26px Manrope">Suivre</div><div style="flex:1;background:#efefef;border-radius:14px;text-align:center;padding:16px;font:600 26px Manrope">Message</div></div>
    <div style="display:flex;gap:30px;padding:10px 40px 30px;overflow:hidden">${hl}</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px">${feed.map((f) => `<img src="${f}" style="width:100%;aspect-ratio:4/5;object-fit:cover;display:block">`).join('')}</div>
   </div>`, CSS);
  await closeBrowser();
  // web copies (WebP) for website/public/social
  const sharp = (await import('sharp')).default;
  const PUBS = path.join(BRAND, '..', 'website', 'public', 'social');
  for (const dir of ['feed', 'stories', 'highlights', 'campaign', 'profile']) {
    fs.mkdirSync(path.join(PUBS, dir), { recursive: true });
    for (const f of fs.readdirSync(path.join(OUT, dir))) await sharp(path.join(OUT, dir, f)).resize({ width: 1080, withoutEnlargement: true }).webp({ quality: 82 }).toFile(path.join(PUBS, dir, f.replace(/\.(jpg|png)$/, '.webp')));
  }
  console.log('instagram done');
}
if (process.argv[1].endsWith('05_instagram.mjs')) await run();
