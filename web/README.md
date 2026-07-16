# OG Aquatics — Depth Commerce storefront

Next.js storefront + owner inventory lab for **OG Aquatics**.

## Features

- **Shop** — fish tanks & support products (photo, SKU/item #, price)
- **Owner dashboard** (`/admin`) — take/upload photo, set item number, price, category
- **About** — Facebook community live in a glass **porthole** window
- **Contact** — call/text + SMS consultation form
- **Living reef** hero canvas (unique, no stock templates)

## Quick start

```bash
cd web
npm install
npm run dev
```

Open http://localhost:3000

### Admin

- URL: http://localhost:3000/admin  
- Default password: `ogaquatics-admin` (from `.env.local` → `ADMIN_PASSWORD`)  
- **Change password before production.**

## Env

See `.env.local`:

- `ADMIN_PASSWORD`
- `ADMIN_SESSION_SECRET`
- `NEXT_PUBLIC_PHONE` / `NEXT_PUBLIC_PHONE_E164`
- `NEXT_PUBLIC_FACEBOOK_GROUP`

## Data

- Products: `data/products.json`
- Uploads: `public/uploads/`

## Brand

Phone **972-295-5792** · Facebook group  
https://www.facebook.com/groups/1990991811143922

Legacy static site preserved in `../legacy-static/`.
