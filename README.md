# Choco Hub — static menu

Responsive, Menuzen-style menu for **The Choco Hub Co.** Built with Vite, React, TypeScript, Tailwind CSS, and [vaul](https://github.com/emilkowalski/vaul) for the mobile dish detail drawer.

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown in the terminal (usually `http://localhost:5173`).

## Contact placeholders

Edit [`src/config/site.ts`](src/config/site.ts) before launch:

- `phoneE164` — used by the **Call** button (`tel:` link)
- `whatsappE164` — used by **Book** (`wa.me` link, no `+` prefix)

## Menu data

All dishes live in [`src/data/menu.json`](src/data/menu.json), transcribed from the academy posters PDF.

## Dish images (Pixabay)

Images are baked into the site under `public/images/menu/` (not loaded from Pixabay at runtime).

1. Get a free API key: https://pixabay.com/api/docs/
2. Copy `.env.example` → `.env` and set `PIXABAY_API_KEY`
3. Install Python deps and run the fetcher:

```bash
pip install -r scripts/requirements.txt
python3 scripts/fetch_menu_images.py
```

The script skips dishes that already have a downloaded image (listed in `scripts/image-manifest.json`). Failed ids are saved to `scripts/image-failures.json` and **retried automatically** on the next `npm run images`. To retry only failures: `npm run images:retry`. It writes WebP files and updates `scripts/image-manifest.json` (synced to `public/image-manifest.json` for the credits page).

Replace any image later by overwriting `public/images/menu/<item-id>.webp` (IDs match `menu.json`).

## Build & deploy on Vercel (free tier)

```bash
npm run build    # output: dist/
npx vercel login
npx vercel       # project name: chocohub
npx vercel --prod
```

Default production URL: **https://chocohub.vercel.app** (if the name is available on your account).

Optional: connect a Git repo in the Vercel dashboard for automatic deploys on push.

## Project layout

- `src/components/` — UI (cards, category nav, drawer, call/book bar)
- `src/data/menu.json` — menu categories and items
- `public/images/menu/` — dish images (CDN-cached on Vercel)
- `docs/` — source PDF copy for reference