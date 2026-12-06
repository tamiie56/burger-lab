# Burger Lab BD — Website (React + Vite)

## Run
```bash
npm install
npm run dev
```
Open http://localhost:5173

## Build
```bash
npm run build
```
When you deploy (Netlify/Vercel), all routes have to fall back to `index.html`. `public/_redirects` already does this on Netlify.

## Pages
`/` Home · `/menu` Menu · `/about` About · `/contact` Contact · `/checkout` Checkout

## Edit content
- **Menu, prices, photos, add-ons:** `public/data/menu.json` (no code change needed).
  Items with `"priceVerified": false` have placeholder prices.
- **Phone, WhatsApp, hours, delivery fee:** `src/data/info.js` (look for `TODO`).
- **Site photos (hero, home gallery, about, contact):** `photos` in `src/data/info.js`. They are Unsplash placeholders for now.
- **Your own photos:** put them in `public/images/` and set `"image": "/images/steak-inside.jpg"`.

## How ordering works
The cart is saved in the browser (localStorage). At checkout the order is sent
to the shop's WhatsApp as a formatted message.

## Structure
```
public/data/menu.json   menu data (loaded at runtime)
src/router.jsx          small client-side router
src/context/            cart state
src/hooks/              useMenu, useOpenStatus
src/pages/              Home, MenuPage, About, Contact, Checkout, NotFound
src/components/         Navbar, Footer, Hero, MenuCard, ItemModal, CartDrawer, ...
src/index.css           all styles (design tokens in :root)
```


## Database + admin panel (Vercel + Neon)

Everything runs on Vercel: the site, the `/api` functions and the database.

1. Deploy the repo on Vercel (Framework: Vite).
2. Vercel project > **Storage** > Create **Neon** (Postgres) > connect to the project. This adds `DATABASE_URL`.
3. Vercel project > **Storage** > Create **Blob** > connect to the project (adds `BLOB_READ_WRITE_TOKEN`, needed only for photo upload).
4. Settings > **Environment Variables**, add `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_SECRET` (see `.env.example`).
5. Redeploy. The tables are created automatically on the first request, and the starter menu is loaded from `api/_lib/seed.js`.
6. Open `/admin` and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

The admin manages orders, the menu (with photo upload), categories, add-ons, contact messages, delivery fee, WhatsApp number and an orders on/off switch.
Orders and contact messages still go out on WhatsApp as before; a copy is saved to the database too.
If the API is unreachable the site falls back to `public/data/menu.json`.

Local testing: `npm run dev` runs only the site. To test `/api` and `/admin` locally use `npx vercel dev` (after `vercel link` and `vercel env pull`).
