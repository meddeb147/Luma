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

## Safety built in
- Checkout is refused (server side) until a database, prices, delivery fee and COD are set and orders are open.
- Prices are always recomputed on the server; card details are never collected.
- The thank-you page only shows for an order that exists in the database; no fake reviews, stock or tracking.
- No analytics are installed. Add them only with your own IDs and a consent banner.

## Test-only files
`tests/fakedb.mjs` and `tests/demo-server.mjs` replace MongoDB with in-memory data and demo prices (39 / 45 DT, delivery 8 DT) for local click-through testing — never use them in production.
