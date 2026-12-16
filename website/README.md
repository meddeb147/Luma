# LUMA shop (Next.js 16 + MongoDB)

French (`/fr`) and Arabic RTL (`/ar`) storefront: home, shop, 2 product pages, about, how-to-use, FAQ, contact, policies, cart, checkout (cash on delivery), thank-you, and `/admin` (orders, messages, settings).

## Run locally
```
npm install
copy .env.example .env.local   # then fill the values
npm run build
npm start                      # http://localhost:3000
npm test                       # unit + API tests (no database needed)
```

## Environment variables
| Name | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string (required for orders / admin) |
| `MONGODB_DB` | Database name (default `luma`) |
| `ADMIN_PASSWORD` | Password for `/admin` |
| `ADMIN_SECRET` | Long random string used to sign the admin cookie |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional: new order / message alerts on Telegram |
| `NEXT_PUBLIC_SITE_URL` | Public URL, for SEO (sitemap, Open Graph) |

## Deploy on Vercel + MongoDB (about 10 minutes)
1. **Vercel**: vercel.com → *Add New… → Project* → import the GitHub repo **meddeb147/Luma**.
   - **Root Directory: `website`** (important), Framework: Next.js (auto).
2. **MongoDB** (pick one):
   - easiest: in the Vercel project → *Storage* (or *Marketplace*) → **MongoDB Atlas** → create a free cluster → it adds `MONGODB_URI` to the project by itself;
   - or mongodb.com/atlas → free M0 cluster → *Database Access*: create a user → *Network Access*: allow `0.0.0.0/0` (Vercel has no fixed IP) → *Connect → Drivers*: copy the `mongodb+srv://…` string → Vercel → Settings → Environment Variables → `MONGODB_URI`.
3. Optional variables: `MONGODB_DB` (default `luma`), `NEXT_PUBLIC_SITE_URL` (your domain, once you have one).
   **Leave `ADMIN_PASSWORD` empty while testing** → `/admin` opens without password (red banner). Add `ADMIN_PASSWORD` + `ADMIN_SECRET` before real customers, then *Redeploy*.
4. Deploy. Open `https://<project>.vercel.app/admin` → **Réglages**: prices, delivery fee, tick *Paiement à la livraison* and *Ouvrir les commandes* → Enregistrer.
5. Test: open the shop on your phone, order → the order appears in `/admin` within 3 s (sound + "NOUVEAU") → **📲 Confirmer via WhatsApp** → WhatsApp opens with the message → send it to yourself / a test number → tap the confirm link → the order turns **Confirmée** in the admin.

## WhatsApp order confirmation (/admin → WhatsApp)
1. **Windows PC (easiest):** double-click `website/whatsapp/LANCER-WHATSAPP.bat`. The first time it asks for `MONGODB_URI`: paste the value from Vercel → Settings → Environment Variables (same database as the live site), or press Enter to use the local `.env.local`. It is saved in `whatsapp/.env.whatsapp` (git-ignored; delete it to change database). The QR code then appears in the window **and** in `/admin` → WhatsApp. Keep the window open; it restarts the service by itself if it stops.
   To start it with Windows: `Win+R` → `shell:startup` → put a shortcut to the `.bat` there.
   **Other machines (VPS, Railway/Render worker):** `npm install` then `npm run whatsapp` with `MONGODB_URI` / `MONGODB_DB` set.
   Vercel cannot run it (it needs a permanent connection). The worker and the website only talk through MongoDB, so the site can stay on Vercel.
2. `/admin` → **WhatsApp** → scan the QR code (if it expired, click **Connecter WhatsApp**) from the shop phone (WhatsApp → Appareils connectés → Connecter un appareil). The session is saved in MongoDB, so restarts reconnect automatically.
   Without the worker (Vercel only) the button **📲 Confirmer via WhatsApp** opens your own WhatsApp with the message ready: you press Send; link answers are still automatic, 1/0 replies you read yourself and click ✓ Confirmée / ✕ Annulée.
3. `/admin` → **Commandes** → **📲 Envoyer confirmation WhatsApp** on a "Nouvelle" order. The customer gets the order summary and can:
   - reply **1** / « Confirmer » / « نعم » / « تأكيد » → order becomes **Confirmée**
   - reply **0** / « Annuler » / « لا » / « إلغاء » → order becomes **Annulée**
   - or tap the confirm / cancel link (page `/fr/order/<code>`; opening the page alone changes nothing).
   She gets an automatic thank-you reply; any other text she writes is shown on the order card.
4. Set `NEXT_PUBLIC_SITE_URL` (e.g. `https://luma.tn`) so the links in the message point to your site.

Notes: this links WhatsApp like WhatsApp Web (Baileys library), not the paid official Business API. WhatsApp can ban numbers that look like spam: use a dedicated shop number, write only to customers who ordered, one message per click (the worker waits 4 s between messages). Optional env: `WA_SEND_GAP_MS`, `WA_LOG_LEVEL`.

## Safety built in
- Checkout is refused (server side) until a database, prices, delivery fee and COD are set and orders are open.
- Prices are always recomputed on the server; card details are never collected.
- The thank-you page only shows for an order that exists in the database; no fake reviews, stock or tracking.
- No analytics are installed. Add them only with your own IDs and a consent banner.

## Test-only files
`tests/fakedb.mjs` and `tests/demo-server.mjs` replace MongoDB with in-memory data and demo prices (39 / 45 DT, delivery 8 DT) for local click-through testing — never use them in production. The demo also runs the real WhatsApp worker in memory (admin password `demo-luma`, test only).
