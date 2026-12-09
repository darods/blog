import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function ghPagesOutput() {
  return {
    name: 'gh-pages-output',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const nested = path.join(root, 'es', '404', 'index.html');
        if (fs.existsSync(nested)) {
          fs.copyFileSync(nested, path.join(root, 'es', '404.html'));
          fs.rmSync(path.join(root, 'es', '404'), { recursive: true, force: true });
        }
        const marker = path.join(root, '.nojekyll');
        if (!fs.existsSync(marker)) fs.writeFileSync(marker, '');
      },
    },
  };
}

export default defineConfig({
  site: 'https://darods.github.io',
  base: '/blog',
  trailingSlash: 'always',
  integrations: [mdx(), ghPagesOutput()],
  i18n: { locales: ['en', 'es'], defaultLocale: 'en' },
});
