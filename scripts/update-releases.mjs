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

async function github(url) {
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response;
}

async function readReleases(id, repo) {
  const result = [];
  let downloads = 0;
  for (let page = 1; ; page++) {
    const url = `https://api.github.com/repos/${repo}/releases?per_page=100&page=${page}`;
    const response = await github(url);
    const published = (await response.json()).filter(release => !release.draft && release.published_at);
    for (const release of published) {
      for (const asset of release.assets) {
        if (id !== 'connect' || /\.apk$/i.test(asset.name)) downloads += asset.download_count;
      }
    }
    result.push(...published.map(release => ({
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
  return { releases: result.sort((a, b) => b.date.localeCompare(a.date)), downloads };
}

try {
  const entries = await Promise.all(Object.entries(repositories).map(async ([id, repo]) => {
    const [releaseData, info] = await Promise.all([
      readReleases(id, repo),
      github(`https://api.github.com/repos/${repo}`).then(response => response.json()),
    ]);
    const stats = { stars: info.stargazers_count, downloads: releaseData.downloads };
    if (!Number.isSafeInteger(stats.stars) || !Number.isSafeInteger(stats.downloads)) throw new Error(`${repo}: invalid GitHub counters`);
    return { id, releases: releaseData.releases, stats };
  }));
  const data = {
    updatedAt: new Date().toISOString(),
    products: Object.fromEntries(entries.map(({ id, releases }) => [id, releases])),
    stats: Object.fromEntries(entries.map(({ id, stats }) => [id, stats])),
  };
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temporary, snapshot);
  console.log(`Updated ${entries.reduce((count, item) => count + item.releases.length, 0)} published releases and GitHub counters.`);
} catch (error) {
  console.error(`GitHub refresh failed. The previous release snapshot was preserved. ${error.message}`);
  process.exitCode = 1;
}
