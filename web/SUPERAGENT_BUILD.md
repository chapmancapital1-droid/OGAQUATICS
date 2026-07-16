# OG Aquatics — Superagent full build handoff

**Date:** 2026-07-16  
**Repo:** https://github.com/chapmancapital1-droid/OGAQUATICS  
**Local:** `C:\Users\Michael Chapman\OGAQUATICS\web`  
**Dev URL:** http://localhost:3456  

## Concept: “Depth Commerce”

Not a generic blue SaaS template. The storefront is a **living reef**: bioluminescent glass specimen cards, canvas reef engine, inventory lab backoffice, and a **Facebook porthole** on About.

## What shipped

| Surface | Path | Notes |
|---------|------|--------|
| Home | `/` | Living reef canvas + featured products |
| Shop | `/shop` | Filters by tanks / support / livestock |
| Product | `/shop/[id]` | Photo, SKU, price, SMS interest |
| About | `/about` | Live Facebook group iframe in porthole |
| Contact | `/contact` | Call/text + SMS consultation form |
| Admin | `/admin` | Photo · item # · price · category → live shop |

## Owner dashboard flow

1. Open `/admin`  
2. Password: `ogaquatics-admin` (change `ADMIN_PASSWORD` in `.env.local`)  
3. Take/upload picture → enter item number → set price → Save  
4. Product appears on `/shop` immediately  

## Brand constants

- Phone: 972-295-5792  
- Facebook: https://www.facebook.com/groups/1990991811143922  

## Commands

```bash
cd web
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

## Legacy

Previous static site → `legacy-static/`

## Next upgrades (optional)

- Stripe checkout  
- Multi-user roles  
- Deploy to Vercel with blob storage for images  
- Facebook Page (not group) for richer Page Plugin embeds  
