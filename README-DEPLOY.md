# history.3hk.fyi — Deployment & Maintenance Guide (v1.0.16)

## Included Files
- `src/components/HistoryTimeline.jsx` — Interactive 3-zone synchronized timeline (React 19 + Tailwind CSS v4) with URL hash deep-linking, multi-token global search (`⌘K`), historical figures index, and live bilingual Wikipedia drawer
- `src/pages/index.astro` — Primary route with `WebApplication` + `Dataset` JSON-LD, theme/language boot sync, and build-time `<noscript>` era & deep-dive index
- `src/pages/history.astro` & `src/pages/404.astro` — Legacy route shell (`noindex`, canonical to `/`, redirected via `public/_redirects`) and dark-mode-aware 404 page
- `public/data/history/` — `manifest.json`, 11 era slices (`p1.json`–`p11.json`), 22 deep-dive slices (`dd-*.json`), `search-index.json`, and `figures-index.json`
- `scripts/fix_figures_index.py` — Schema-safe anomaly cleaner for `public/data/history/figures-index.json`

## Deployment Steps (Cloudflare Workers Static Assets)
1. Run `npm install && npm run build` locally to verify zero build errors.
2. Commit and push to `main` on `carlli98-jpg/history`:
   ```bash
   git add .
   git commit -m "Release history.3hk.fyi v1.0.16"
   git push origin main
   ```
3. Cloudflare Workers Builds runs `npm run build` and deploys `./dist` per `wrangler.jsonc`.
4. Hard-refresh `https://history.3hk.fyi` once deployment completes.
