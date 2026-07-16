# Host OG Aquatics on Vercel

The live app lives in the **`web/`** folder (Next.js).  
Repo: `chapmancapital1-droid/OGAQUATICS`

---

## How Vercel fits this project

```
GitHub (OGAQUATICS)
        │
        ▼
   Vercel project
   Root Directory = web
        │
        ▼
  https://your-app.vercel.app
   (CDN + serverless functions)
```

| Piece | On Vercel |
|-------|-----------|
| Home, shop, about, contact | ✅ Works great |
| Seed products (JSON in repo) | ✅ Visible after deploy |
| Admin login | ✅ With env password |
| **New product photos + prices saved forever** | ⚠️ Needs cloud storage (see below) |

Vercel’s serverless filesystem is **ephemeral**. Writes to `data/products.json` and `public/uploads` work on your PC, but **do not permanently stick** on Vercel.  
For launch day you can still ship the **storefront + seeded catalog**; full backoffice persistence is a small follow-up (Vercel Blob + KV/DB).

---

## Option A — Deploy from the Vercel website (easiest)

1. Push the code to GitHub (include the `web/` folder).
2. Go to [vercel.com](https://vercel.com) → **Add New… → Project**.
3. Import **`chapmancapital1-droid/OGAQUATICS`**.
4. **Important settings before Deploy:**

   | Setting | Value |
   |---------|--------|
   | **Root Directory** | `web` ← click *Edit* and set this |
   | Framework Preset | Next.js (auto) |
   | Build Command | `npm run build` (default) |
   | Output | Next.js default (leave blank) |
   | Install Command | `npm install` |

5. **Environment Variables** (Project → Settings → Environment Variables):

   | Name | Example value | Environments |
   |------|----------------|--------------|
   | `ADMIN_PASSWORD` | a long secret you choose | Production, Preview |
   | `ADMIN_SESSION_SECRET` | random long string | Production, Preview |
   | `NEXT_PUBLIC_PHONE` | `972-295-5792` | Production, Preview |
   | `NEXT_PUBLIC_PHONE_E164` | `+19722955792` | Production, Preview |
   | `NEXT_PUBLIC_FACEBOOK_GROUP` | `https://www.facebook.com/groups/1990991811143922` | Production, Preview |
   | `NEXT_PUBLIC_BUSINESS_NAME` | `OG Aquatics` | Production, Preview |

6. Click **Deploy**.
7. Open the URL Vercel gives you (e.g. `https://ogaquatics.vercel.app`).

Every push to `main` will auto-redeploy (if you leave Production Branch = `main`).

---

## Option B — Deploy with CLI (from this machine)

```powershell
cd "C:\Users\Michael Chapman\OGAQUATICS\web"

# Login once (browser)
npx vercel login

# Link project + set root (first time)
npx vercel

# Production deploy
npx vercel --prod
```

When the CLI asks **“In which directory is your code located?”** for a monorepo-style repo, either:

- run from inside `web/` (as above), **or**
- set Root Directory to `web` in the Vercel dashboard after the first link.

Set env vars in the dashboard (or):

```powershell
npx vercel env add ADMIN_PASSWORD
npx vercel env add ADMIN_SESSION_SECRET
# …same for NEXT_PUBLIC_* vars
npx vercel --prod
```

---

## Custom domain (optional)

1. Vercel project → **Settings → Domains**
2. Add `ogaquatics.com` (or whatever he owns)
3. Point DNS where Vercel says (usually `A` / `CNAME` records)
4. Wait for HTTPS (automatic)

---

## Git push checklist (before first import)

From the machine:

```powershell
cd "C:\Users\Michael Chapman\OGAQUATICS"
git add web README.md DEPLOY_VERCEL.md
git status
# Commit with an email Vercel/Hobby accepts if the team is on Hobby
git commit -m "Add Next.js storefront for Vercel (web/)"
git push origin main
```

**Hobby plan note:** Vercel can **block** deploys if git commit authors aren’t on the Vercel team. Use the GitHub email tied to the Vercel account (e.g. `gangsternerd68@gmail.com` if that’s the team owner).

---

## After deploy — smoke test

- `/` — reef hero + featured products  
- `/shop` — catalog  
- `/about` — Facebook porthole  
- `/contact` — SMS form  
- `/admin` — login with `ADMIN_PASSWORD`  

Seed products from `web/data/products.json` should show.  
If you add products in admin on Vercel, **expect them to vanish after cold starts** until we add Blob/DB.

---

## Phase 2 — Make admin durable on Vercel (recommended next)

| Need | Use |
|------|-----|
| Product photos | [Vercel Blob](https://vercel.com/docs/storage/vercel-blob) |
| Product records | Vercel KV / Postgres / Turso / Supabase |

That’s a half-day Superagent task after the first public URL is live.

---

## Local vs production

| | Local | Vercel |
|--|-------|--------|
| Command | `cd web && npm run dev` | Git push or `npx vercel --prod` |
| URL | http://localhost:3456 | `*.vercel.app` or custom domain |
| Product files | Disk under `web/data` + `public/uploads` | Ephemeral unless Blob/DB |
| Secrets | `web/.env.local` | Vercel Environment Variables |

Never commit `.env.local` with real passwords.

---

## One-line answer

**Host it by importing the GitHub repo into Vercel, set Root Directory to `web`, add the env vars above, and Deploy.** Storefront goes live immediately; keep admin photo inventory on the PC until we wire Blob storage.
