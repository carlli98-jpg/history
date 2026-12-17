import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Determine the real last-modified date of the interactive history timeline
 * datasets so Googlebot sees an accurate <lastmod> instead of a build-time stamp.
 */
function getHistoryLastMod() {
  try {
    const out = execSync(
      'git log -1 --format=%cI -- public/data/history src/components/HistoryTimeline.jsx',
      { stdio: ['ignore', 'pipe', 'ignore'] }
    )
      .toString()
      .trim();
    if (out) {
      const d = new Date(out);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
    }
  } catch {
    // Fall back to dataset file mtime when .git history is unavailable
  }

  const dataDir = path.resolve('./public/data/history');
  if (!fs.existsSync(dataDir)) return null;

  let latestMs = 0;
  for (const entry of fs.readdirSync(dataDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.json')) continue;
    const ms = fs.statSync(path.join(dataDir, entry.name)).mtimeMs;
    if (ms > latestMs) latestMs = ms;
  }
  return latestMs > 0 ? new Date(latestMs).toISOString() : null;
}

const historyLastMod = getHistoryLastMod();

export default defineConfig({
  site: 'https://history.3hk.fyi',
  integrations: [
    react(),
    sitemap({
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        if (pathname === '/') {
          if (historyLastMod) item.lastmod = historyLastMod;
          item.changefreq = 'weekly';
          item.priority = 1.0;
        }
        return item;
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
