
import { readFile, rename, writeFile } from 'node:fs/promises';

const snapshot = new URL('../src/data/telegram.json', import.meta.url);
const temporary = new URL('../src/data/telegram.' + process.pid + '.tmp', import.meta.url);

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function plainText(html) {
  return html.replace(/<[^>]*>/g, '').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity) => {
    if (entity[0] !== '#') return entities[entity.toLowerCase()] ?? match;
    const hexadecimal = entity[1].toLowerCase() === 'x';
    const point = Number.parseInt(entity.slice(hexadecimal ? 2 : 1), hexadecimal ? 16 : 10);
    return point <= 0x10ffff ? String.fromCodePoint(point) : match;
  }).replace(/\s+/g, ' ').trim();
}
function clip(text, limit) {
  const characters = Array.from(text);
  if (characters.length <= limit) return text;
  const part = characters.slice(0, limit).join('');
  const space = part.lastIndexOf(' ');
  return (space > limit * 0.7 ? part.slice(0, space) : part) + '…';
}

try {
  const response = await fetch('https://t.me/s/pxl_serv', { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const html = await response.text();
  const subscriberText = html.match(/class="counter_value"[^>]*>([\d\s]+)<\/span>\s*<span class="counter_type"[^>]*>subscribers?<\/span>/)?.[1];
  const entries = [...html.matchAll(/data-post="pxl_serv\/(\d+)"([\s\S]*?)(?=data-post="pxl_serv\/|$)/g)]
    .map(([, id, entry]) => ({ id: Number(id), date: entry.match(/datetime="([^"]+)"/)?.[1], entry }))
    .filter(({ date }) => date && Number.isFinite(Date.parse(date)))
    .sort((a, b) => b.id - a.id);
  const latest = entries[0];
  if (!subscriberText || !latest) throw new Error('The public preview did not expose an exact subscriber count and a dated post.');

  const body = latest.entry.match(/<div class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
  const [heading = '', ...paragraphs] = body.split(/<br\s*\/?>/gi).filter(line => !/^\s*<a\b[\s\S]*<\/a>\s*$/i.test(line)).map(plainText).filter(Boolean);
  const title = clip(heading, 100);
  const excerpt = clip(paragraphs.length ? paragraphs.join(' ') : heading.length > 100 ? heading : '', 225);
  const data = {
    checkedAt: new Date().toISOString().slice(0, 10),
    subscribers: Number(subscriberText.replace(/\s/g, '')),
    post: { id: latest.id, date: new Date(latest.date).toISOString(), title, excerpt },
  };
  const json = JSON.stringify(data, null, 2) + '\n';
  const previous = await readFile(snapshot, 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return '';
  });
  if (previous.replaceAll('\r\n', '\n') !== json) {
    await writeFile(temporary, json);
    await rename(temporary, snapshot);
  }
  console.log('Telegram snapshot updated from @pxl_serv. Post ' + latest.id);
} catch (error) {
  console.error('Telegram refresh failed. The previous snapshot was preserved. ' + error.message);
  process.exitCode = 1;
}
