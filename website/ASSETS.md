# LUMA — website asset guide

Every file in `website/public`, where it comes from and where it is used.

**Source.** All photos are cropped from the reference boards in `LUMA_References/` by `brand/_tools/06_web_assets.mjs`: no 3D renders, no stock photos. Images are WebP. They are art-direction visuals of the cardboard push-up tube, to be replaced by photos of the manufactured product before launch (`conceptNote` under the product cards says so).

**Rules applied when cropping the boards** (from `LUMA_References/LUMA_Website_Visual_Assets/README_IMPORTANT.txt`):
- Crops avoid the board text, so none of these are reused: "100 % natural", "dermatologically tested", "all-day freshness", "sensitive skin", "long-lasting", certification badges, misspelled AI text.
- No intimate body photography. Lifestyle photos are only face, shoulders and raised arm.
- Packaging is always the cardboard push-up tube: never a jar, plastic tube, glass or tin.
- `lifestyle-applying` was removed: it showed a clear stick being applied, which does not match a cream in a tube.

Resolution is limited by the size of the boards (crops were upscaled with lanczos3 and sharpened). For a real launch, replace them with real product photos at the same names and ratios.

## /images — editorial and lifestyle

| File | Size | Used on |
|---|---|---|
| `hero-desktop.webp` | 2200×1766 | Home hero, arch image (screens ≥ 960 px) |
| `hero-mobile.webp` | 1200×985 | Home hero on phones; About page, second section |
| `hero-duo-wide.webp` | 2000×1200 | Home, "Contact" call-to-action block |
| `lifestyle-arm-raised.webp` | 900×926 | Home, "Un geste simple" section; underarm product gallery |
| `lifestyle-arm-raised-2.webp` | 1000×1189 | How-to-use page, underarm section |
| `lifestyle-portrait.webp` | 900×1598 | About page, first section (arch) |
| `botanical-pink-drop.webp` | 700×1128 | Home, quote band (left; hidden on phones) |
| `botanical-lavender.webp` | 700×1005 | Home, quote band (right); intimate product gallery |
| `botanical-pink-flowers.webp` | 700×753 | Home hero floating tile; page header flower (`.page-head`) |
| `botanical-lavender-sprigs.webp` | 700×762 | Home hero floating tile; lavender page header (`.page-head.lav`) |
| `bg-blossom-left.webp`, `bg-lavender-corner.webp` | 600 px | Spare decorative backgrounds (not used yet) |
| `og.jpg` | 1200×630 | Social share preview (`app/[lang]/layout.js` Open Graph) |

## /products — packshots and packaging details

| File | Used on |
|---|---|
| `underarm-packshot.webp` | Underarm card (home, shop), first image of its product gallery, cart line, JSON-LD |
| `intimate-packshot.webp` | Intimate card, first image of its product gallery, cart line; home "Transparence" section |
| `underarm-open-cream.webp` | Home packaging mosaic (big tile); underarm gallery |
| `intimate-open-cream.webp` | Intimate gallery; how-to-use page, intimate section |
| `underarm-label-closeup.webp` | Underarm gallery |
| `intimate-label-closeup.webp` | Intimate gallery; home packaging mosaic |
| `caps-pink.webp` / `caps-lavender.webp` | Product galleries (removable cap) |
| `paperboard-texture.webp` | Home packaging mosaic (cardboard material) |
| `tube-open-topdown.webp` | Spare (not used yet) |

Image lists per product live in `lib/catalog.js` (`images: [{ src, w, h, alt }]`).

## /branding — logo files

Made by `brand/_tools/01_logo.mjs` (three-leaf lotus emblem + LUMA wordmark), in five colours: blush, cream, lavender, plum, white.
`luma-icon-*`, `luma-wordmark-*`, `luma-horizontal-*`, `luma-stacked-*`, `luma-stackedNoTag-*` (SVG), and PNG for badge and icon.
Used on the site: `luma-icon-cream.svg` (marquee separator and footer watermark). The header and footer logo is inline SVG (`components/art.js`) drawn from the same shapes. The others are for print, partners and social.

## /icons — line icons

29 SVG icons from `brand/04_icons` (alert, arrow, cart, cash, chat, check, close, drop, facebook, flask, globe, hand, heart, info, instagram, layers, leaf, lotus, mail, menu, minus, phone, plus, recycle, sun, tiktok, truck, tube, underarm). The site draws them inline through `components/Icon.js`; these files are the standalone copies for other uses.

## /social — Instagram system

Made by `brand/_tools/05_instagram.mjs` (full-size PNG/JPG masters in `brand/07_instagram`). The grid alternates pink and lavender tiles.

| Folder | Files | Use |
|---|---|---|
| `feed/` | `luma-post-01` … `09` (1080×1350, 4:5) | First 9 posts. 01, 03, 04, 06, 07, 09 also make up the home page Instagram strip |
| `stories/` | `luma-story-01-launch` … `05` (1080×1920) | Launch, question box, external-use reminder, how it works, new post |
| `highlights/` | `luma-highlight-*` (luma, produits, utilisation, ingredients, livraison, faq) | Highlight covers |
| `campaign/` | `luma-launch-01-duo`, `luma-launch-02-countdown`, `luma-announce-underarm`, `luma-announce-intimate` | Launch campaign and announcement templates |
| `profile/` | `luma-profile-picture`, `luma-instagram-profile-concept` | Profile picture and profile page preview |

The home page Instagram tiles link to the Instagram URL set in Admin → Réglages. Without one, they show as images only.

## Regenerate

```
cd brand/_tools
node 06_web_assets.mjs   # crops → website/public/images + /products (+ og.jpg)
node 05_instagram.mjs    # Instagram set → brand/07_instagram + website/public/social
```
