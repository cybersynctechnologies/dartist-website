import { copyFile, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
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
      if (!process.env.PAGES_PREVIEW) await rm(`${root}logos`, { recursive: true, force: true }); // logo options are for review only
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

// `npm run build:launch`: keep only the countdown page and the files it uses.
const launchOnly = {
  name: 'launch-only',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      if (!process.env.LAUNCH_ONLY) return;
      const root = fileURLToPath(dir);
      let used = await readFile(`${root}launch/index.html`, 'utf8');
      const files = [];
      for (const f of await readdir(root, { recursive: true })) if ((await stat(root + f)).isFile()) files.push(f);
      const name = (f) => f.split('/').pop();
      for (const f of files) if (/\.(css|js)$/.test(f) && used.includes(name(f))) used += await readFile(root + f, 'utf8');
      await copyFile(`${root}launch/index.html`, `${root}index.html`);
      for (const f of files) if (f !== 'index.html' && (f.endsWith('.html') || !used.includes(name(f)))) await rm(root + f);
    },
  },
};

export default defineConfig({
  output: 'static',
  base: base || undefined,
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  integrations: [prefixLinks, launchOnly],
});
