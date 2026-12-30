import { writeFile } from 'node:fs/promises';

const site = 'https://clips.thepxl.xyz/';
const output = new URL('../src/data/clips-release.json', import.meta.url);
let release = { version: null, url: null };

try {
  const response = await fetch(site, { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  for (const [anchor] of html.matchAll(/<a\b[^>]*\sdata-download(?=[\s=>])[^>]*>/gi)) {
    const version = anchor.match(/\sdata-version=["']([^"']+)["']/i)?.[1];
    const href = anchor.match(/\shref=["']([^"']+)["']/i)?.[1];
    if (!version || !/^\d+\.\d+(?:\.\d+)?(?:-[\w.-]+)?$/.test(version) || !href) continue;
    const url = new URL(href.replaceAll('&amp;', '&'), site);
    if (url.protocol !== 'https:' || url.username || url.password || !/\.(exe|msi|zip)$/i.test(url.pathname)) continue;
    release = { version, url: url.href };
    break;
  }
  if (!release.version) throw new Error('No supported download link with a version');
  console.log(`PXL Clips ${release.version}`);
} catch (error) {
  console.warn(`PXL Clips refresh failed (${error.message}). Linking to the official site.`);
}

await writeFile(output, `${JSON.stringify(release, null, 2)}\n`);
