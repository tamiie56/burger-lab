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
