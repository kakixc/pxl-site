import { rename, writeFile } from 'node:fs/promises';

const snapshot = new URL('../src/data/telegram.json', import.meta.url);
const temporary = new URL(`../src/data/telegram.${process.pid}.tmp`, import.meta.url);

try {
  const response = await fetch('https://t.me/s/pxl_serv', { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const html = await response.text();
  const subscriberText = html.match(/class="counter_value"[^>]*>([\d\s]+)<\/span>\s*<span class="counter_type"[^>]*>subscribers?<\/span>/)?.[1];
  const entries = [...html.matchAll(/data-post="pxl_serv\/(\d+)"([\s\S]*?)(?=data-post="pxl_serv\/|$)/g)]
    .map(([, id, entry]) => ({ id: Number(id), date: entry.match(/datetime="([^"]+)"/)?.[1] }))
    .filter(({ date }) => date && Number.isFinite(Date.parse(date)))
    .sort((a, b) => b.id - a.id);
  if (!subscriberText || !entries[0]) throw new Error('The public preview did not expose an exact subscriber count and a dated post.');

  const data = {
    checkedAt: new Date().toISOString().slice(0, 10),
    subscribers: Number(subscriberText.replace(/\s/g, '')),
    post: { id: entries[0].id, date: new Date(entries[0].date).toISOString() },
  };
  await writeFile(temporary, `${JSON.stringify(data, null, 2)}\n`);
  await rename(temporary, snapshot);
  console.log(`Telegram snapshot updated from @pxl_serv on ${data.checkedAt}.`);
} catch (error) {
  console.error(`Telegram refresh failed. The previous snapshot was preserved. ${error.message}`);
  process.exitCode = 1;
}
