# OG Aquatics fish-tank website

This is a complete, responsive static website for **OG Aquatics**. The contact number used throughout the site is **972-295-5792**.

## Homepage aquarium

The front page contains a live Canvas 2D aquarium simulation with:

- Colorful fish that independently choose randomized destinations and swimming paths
- Animated tails and fins, depth-based sizing, plants, rocks, driftwood, bubbles, particles, light rays, and moving water
- **Feed Fish**, **Moonlight**, and **Pause** controls
- Click or tap feeding inside the tank
- A static reduced-motion mode for visitors who request less animation
- No external JavaScript libraries or downloaded 3D models

## Open locally

Open `index.html` in a modern browser. No package manager or build step is required.

For local development, run a simple server from this folder:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Main files

- `index.html` — page structure, business content, contact links, and consultation form
- `css/styles.css` — responsive layout, aquarium frame, and all visual styling
- `js/aquarium.js` — live fish-tank simulation and interactive controls
- `js/app.js` — mobile navigation, FAQ accordion, scroll effects, and consultation text-message form
- `assets/` — OG Aquatics logo, Facebook artwork, and updated promotional artwork

## Contact actions

Telephone links use `tel:+19722955792`. The consultation form opens the visitor's messaging app with a prepared text addressed to `+19722955792`; the visitor reviews the text before sending it.

## Publishing

Upload the contents of this folder to the public root of any static host, including Netlify, Cloudflare Pages, GitHub Pages, cPanel, or a standard web server. Before launch, confirm the company's exact service area, final service list, pricing language, and domain name.
