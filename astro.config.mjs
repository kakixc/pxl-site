import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.PXL_SITE_ORIGIN || 'https://kakixc.github.io',
  base: process.env.PXL_SITE_BASE ?? '/pxl-site',
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  vite: { build: { assetsInlineLimit: 0 } },
});
