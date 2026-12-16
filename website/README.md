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

## Deploy (Vercel)
Import the `website` folder as a project, add the variables above, deploy. Then open `/admin`, fill **Réglages** (prices, delivery, COD) and switch orders on.

## WhatsApp order confirmation (/admin → WhatsApp)
1. On a machine that **stays on** (small VPS, Railway/Render "worker", or your own PC), in this folder with the same `.env.local`:
   ```
   npm install
   npm run whatsapp
   ```
   Vercel cannot run it (it needs a permanent connection). The worker and the website only talk through MongoDB, so the site can stay on Vercel.
2. `/admin` → **WhatsApp** → **Connecter WhatsApp** → scan the QR code from the shop phone (WhatsApp → Appareils connectés → Connecter un appareil). The session is saved in MongoDB, so restarts reconnect automatically.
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
