# history.3hk.fyi — Standalone Interactive World & Chinese History Timeline (v1.0.24)

Standalone Astro v5 + React 19 + Tailwind CSS v4 deployment package for **https://history.3hk.fyi** (`https://github.com/carlli98-jpg/history.git`).

## Quick Deployment (Cloudflare Workers)
1. Upload all files inside this package to `https://github.com/carlli98-jpg/history`.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Import a repository** → select `carlli98-jpg/history`.
3. Build command: `npm run build` (uses `wrangler.jsonc` with `./dist`).
4. Under **Settings → Domains & Routes**, add custom domain **`history.3hk.fyi`**.

## Maintenance Scripts
- Audit & clean `figures-index.json` anomalies (dry-run first):
  ```bash
  python3 scripts/fix_figures_index.py public/data/history --dry-run
  ```
