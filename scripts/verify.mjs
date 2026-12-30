import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { relative, resolve } from 'node:path';

const output = resolve(process.argv[2] ?? 'dist');
const origin = process.env.PXL_SITE_ORIGIN || 'https://kakixc.github.io';
const base = (process.env.PXL_SITE_BASE ?? '/pxl-site').replace(/\/$/, '');
const repositories = JSON.parse(await readFile('src/data/repositories.json', 'utf8'));
const snapshot = JSON.parse(await readFile('src/data/releases.json', 'utf8'));
const labs = JSON.parse(await readFile('src/data/labs.json', 'utf8'));
const routes = ['', 'products', 'releases', 'about', 'support', 'privacy',
  ...Object.keys(repositories).map(id => `products/${id}`), 'products/store', 'products/music', 'products/clips', 'labs', ...Object.entries(labs).map(([id, app]) => `${app.section ?? 'labs'}/${id}`)];
const routePath = (lang, route) => `${base}/${[lang === 'en' ? 'en' : '', route].filter(Boolean).join('/')}${lang === 'en' || route ? '/' : ''}`;
const htmlFiles = new Set((await readdir(output, { recursive: true })).filter(file => file.endsWith('.html')).map(file => file.replaceAll('\\', '/')));
const titles = new Set();
const resources = new Set();
const html = new Map();

function localFile(path) {
  assert(path === base || path.startsWith(`${base}/`), `Path escapes the Pages base: ${path}`);
  const name = decodeURIComponent(path.slice(base.length)).replace(/^\/+/, '');
  const target = resolve(output, !name || path.endsWith('/') ? `${name}index.html` : name);
  assert(!relative(output, target).startsWith('..'), `Path escapes dist: ${path}`);
  return target;
}

for (const id of Object.keys(repositories)) {
  const entries = snapshot.products[id];
  assert(entries?.length, `Missing release data for ${id}`);
  for (const release of entries) {
    assert(release.url.startsWith(`https://github.com/${repositories[id]}/releases/tag/`), `Invalid release URL: ${release.url}`);
    assert(['stable','beta','alpha','preview','rc'].includes(release.channel), `Invalid release channel: ${release.tag}`);
  }
}

for (const lang of ['ru', 'en']) {
  for (const id of ['weather', ...Object.keys(labs).filter(id => labs[id].section === 'products')]) {
    const legacy = await readFile(localFile(routePath(lang, `labs/${id}`)), 'utf8');
    assert.match(legacy, /http-equiv="refresh"/i);
    assert(legacy.includes(routePath(lang, `products/${id}`)), `${id} redirect must preserve the locale`);
  }
  for (const route of routes) {
    const path = routePath(lang, route);
    const url = new URL(path, origin);
    const source = await readFile(localFile(path), 'utf8');
    html.set(url.href, source);
    assert(source.includes(`<html lang="${lang}">`), `${path}: document language`);
    assert(source.includes(`rel="canonical" href="${url.href}"`), `${path}: canonical`);
    for (const language of ['ru', 'en', 'x-default']) {
      const alternate = new URL(routePath(language === 'x-default' ? 'ru' : language, route), origin).href;
      assert(source.includes(`hreflang="${language}" href="${alternate}"`), `${path}: alternate ${language}`);
    }
    const title = source.match(/<title>([^<]+)<\/title>/)?.[1];
    assert(title && !titles.has(title), `${path}: unique title`);
    titles.add(title);
    assert.match(source, /<meta name="description" content="[^\"]+"/);
    assert.match(source, /property="og:image" content="[^\"]+"/);
    assert.match(source, /name="twitter:card" content="summary_large_image"/);
  }
}

for (const file of ['404.html', 'en/404/index.html']) {
  assert(htmlFiles.has(file), `Missing ${file}`);
  const source = await readFile(resolve(output, file), 'utf8');
  assert.match(source, /name="robots" content="noindex, follow"/);
  html.set(new URL(`${base}/${file === '404.html' ? file : 'en/404/'}`, origin).href, source);
}

for (const [url, source] of html) {
  for (const match of source.matchAll(/\b(?:href|src)="([^\"]+)"|\bproperty="og:image" content="([^\"]+)"/g)) {
    const reference = (match[1] ?? match[2]).replaceAll('&amp;', '&');
    const target = new URL(reference, url);
    if (target.origin !== new URL(origin).origin) continue;
    if (/^https?:\/\//.test(reference) && base && !target.pathname.startsWith(`${base}/`) && target.pathname !== base) continue;
    if (target.hash && (match[1] ?? '').startsWith('#')) {
      assert(source.includes(`id="${target.hash.slice(1)}"`), `${url}: missing anchor ${target.hash}`);
    }
    resources.add(localFile(target.pathname));
  }
}

await Promise.all([...resources].map(async file => assert((await stat(file)).isFile(), `Missing local file: ${file}`)));
const sitemap = await readFile(resolve(output, 'sitemap.xml'), 'utf8');
assert.equal((sitemap.match(/<loc>/g) ?? []).length, routes.length * 2);
const robots = await readFile(resolve(output, 'robots.txt'), 'utf8');
assert(robots.includes(new URL(`${base}/sitemap.xml`, origin).href));
console.log(`Verified ${titles.size} indexable pages, 2 localized 404 pages and ${resources.size} linked local files.`);
