import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

// Plain static files: `npm run build` writes dist/, which runs on any host.
// `npm run build:pages` builds for a subfolder (GitHub Pages): BASE_PATH is added to every internal link.
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');

const prefixLinks = {
  name: 'prefix-links',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const root = fileURLToPath(dir);
      const drop = process.env.PAGES_PREVIEW ? [] : ['logos', 'launch']; // for review only
      if (process.env.LIVE) {
        if (!(await readFile(`${root}book/index.html`, 'utf8')).includes('<video')) drop.push('video');
        // Always fetch fresh pages, so visitors get the open site at launch and later updates right away
        await writeFile(`${root}.htaccess`, 'ErrorDocument 404 /404.html\n<IfModule mod_headers.c>\n  <FilesMatch "\\.html$">\n    Header set Cache-Control "no-cache"\n  </FilesMatch>\n</IfModule>\n');
      }
      for (const d of drop) await rm(root + d, { recursive: true, force: true });
      if (!base) return;
      const fix = (url) => (url.startsWith('/') && !url.startsWith('//') && url !== base && !url.startsWith(`${base}/`) ? base + url : url);
      for (const f of await readdir(root, { recursive: true })) {
        if (!f.endsWith('.html')) continue;
        const html = await readFile(root + f, 'utf8');
        await writeFile(root + f, html
          .replace(/(\s(?:href|src|poster)=")([^"]*)/g, (_, a, u) => a + fix(u))
          .replace(/(\ssrcset=")([^"]*)/g, (_, a, s) => a + s.split(',').map((x) => fix(x.trim())).join(', ')));
      }
    },
  },
};

export default defineConfig({
  output: 'static',
  base: base || undefined,
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  integrations: [prefixLinks],
});
