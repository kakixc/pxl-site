import { readFile, rename, writeFile } from 'node:fs/promises';

const repositories = JSON.parse(await readFile(new URL('../src/data/repositories.json', import.meta.url), 'utf8'));
const snapshot = new URL('../src/data/releases.json', import.meta.url);
const temporary = new URL(`../src/data/releases.${process.pid}.tmp`, import.meta.url);
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'PXL-site-content' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

function channel(tag, prerelease) {
  return tag.match(/(?:^|[.\-_])(alpha|beta|preview|rc)(?=$|[.\-_\d])/i)?.[1]?.toLowerCase()
    ?? (prerelease ? 'preview' : 'stable');
}

async function readReleases(repo) {
  const result = [];
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`;
    const response = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
    if (!response.ok) throw new Error(`${repo}: HTTP ${response.status}`);
    const releases = await response.json();
    result.push(...releases.filter(release => !release.draft && release.published_at).map(release => ({
      tag: release.tag_name,
      date: release.published_at,
      channel: channel(release.tag_name, release.prerelease),
      url: release.html_url,
      assets: release.assets.filter(asset => /\.(apk|zip|exe|appimage|bin|uf2)$/i.test(asset.name)).map(asset => ({
        name: asset.name,
        url: asset.browser_download_url,
      })),
    })));
    if (!response.headers.get('link')?.includes('rel="next"')) break;
  }
  if (!result.length) throw new Error(`${repo}: no published releases returned`);
  return result.sort((a, b) => b.date.localeCompare(a.date));
}

try {
  const products = await Promise.all(Object.entries(repositories).map(async ([id, repo]) => [id, await readReleases(repo)]));
  const data = { updatedAt: new Date().toISOString(), products: Object.fromEntries(products) };
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temporary, snapshot);
  console.log(`Updated ${products.reduce((count, [, items]) => count + items.length, 0)} published releases.`);
} catch (error) {
  console.error(`GitHub refresh failed. The previous release snapshot was preserved. ${error.message}`);
  process.exitCode = 1;
}
