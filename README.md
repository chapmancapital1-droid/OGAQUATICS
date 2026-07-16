# OG Aquatics

**Depth commerce** storefront for fish tanks and tank-support products.

## Run the new site

```bash
cd web
npm install
npm run dev
```

- Storefront: http://localhost:3000  
- Shop: http://localhost:3000/shop  
- About + Facebook porthole: http://localhost:3000/about  
- Contact: http://localhost:3000/contact  
- **Owner dashboard** (photo · item # · price): http://localhost:3000/admin  

Default admin password: `ogaquatics-admin` (change in `web/.env.local`).

## Business

- Phone: **972-295-5792**
- Facebook: https://www.facebook.com/groups/1990991811143922

## Layout

| Path | Purpose |
|------|---------|
| `web/` | Next.js app (production site) |
| `legacy-static/` | Previous static aquarium marketing site |
| `assets/` | Original brand files (also copied into `web/public/brand`) |

## Owner workflow

1. Open `/admin` and sign in.  
2. Take or upload a product photo.  
3. Enter item number (SKU), name, price, category.  
4. Save — product appears on `/shop` and can be featured on the homepage.
