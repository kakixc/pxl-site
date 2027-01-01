import { defineConfig } from 'astro/config';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const telegramScript = fileURLToPath(new URL('./scripts/update-telegram.mjs', import.meta.url));

function refreshTelegram() {
  execFile(process.execPath, [telegramScript], { windowsHide: true }, (error, stdout, stderr) => {
    if (error) console.warn(stderr.trim() || error.message);
    else console.info(stdout.trim());
  });
}

export default defineConfig({
  site: process.env.PXL_SITE_ORIGIN || 'https://kakixc.github.io',
  base: process.env.PXL_SITE_BASE ?? '/pxl-site',
  output: 'static',
  trailingSlash: 'ignore',
  devToolbar: { enabled: false },
  integrations: [{
    name: 'pxl-telegram-preview',
    hooks: {
      'astro:server:setup': ({ server }) => {
        refreshTelegram();
        const timer = setInterval(refreshTelegram, 3 * 60 * 60 * 1000);
        timer.unref();
        server.httpServer?.once('close', () => clearInterval(timer));
      },
    },
  }],
  vite: { build: { assetsInlineLimit: 0 } },
});
