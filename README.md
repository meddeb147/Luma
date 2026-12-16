# LUMA — brand & e-commerce

Tagline: *Your comfort, naturally.* · *Votre confort, naturellement.* · *راحتكِ، بلمسةٍ طبيعيّة.*

| Folder | Contents |
|---|---|
| `LUMA_References/` | Your original brief (PDF), prompt and reference boards — untouched |
| `brand/01_logo` | Logo in SVG + PNG: stacked, horizontal, wordmark, icon, badges; plum / cream / white / blush / lavender |
| `brand/02_colors_typography` | Palette + type sheet |
| `brand/03_illustrations` | Botanical motifs and seamless patterns (blush, lavender, cream) |
| `brand/04_icons` | Line icon set (SVG) |
| `brand/05_packaging` | Print-ready wraps, cap labels and dielines for both tubes (HTML editable, PDF vector, PNG) |
| `brand/06_photography` | `reference-crops/` cleaned crops from your reference boards |
| `brand/07_instagram` | Profile picture, profile concept, 9-post feed, 5 stories, 6 highlight covers |
| `brand/_tools` | Scripts that regenerate everything (see below) |
| `website/` | Next.js 16 + MongoDB shop, FR + AR, with /admin — see `website/README.md` |
| `docs/` | Packaging feasibility checklist, owner inputs to provide |

## Regenerate brand assets
```
cd brand/_tools
npm install
node 01_logo.mjs        # logos
node 02_identity.mjs    # colours, patterns, icons
node 03_packaging.mjs   # wraps + dielines (edit DIM / PRODUCTS at the top first)
node 05_instagram.mjs   # Instagram set (also exports WebP to website/public/social)
node 06_web_assets.mjs  # website images cropped from LUMA_References → website/public
```
No 3D: every website and Instagram photo comes from the reference boards in `LUMA_References`. Run 06 before 05. Every file in `website/public` and where it is used: [`website/ASSETS.md`](website/ASSETS.md).

## Important
- All product photos are **art-direction visuals from the reference boards** (paperboard push-up tube). Replace them with real photos of the manufactured product before launch.
- Every `[À FOURNIR]` / `[à confirmer]` / `TBD` value is a placeholder — see `docs/OWNER-INPUTS.md`.
- Reference crops in `reference-crops/mood-only-old-concept-logo/` show the old lotus logo from the boards: mood only, do not publish.
