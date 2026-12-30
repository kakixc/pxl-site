import snapshot from './releases.json';
import { appIds, labRoute } from './labs';
import { productIds, externalProjects, type Locale, type ProductId } from './products';

export const sections = ['products', 'releases', 'about', 'support', 'privacy'] as const;
export const contentRoutes = ['', ...sections, ...productIds.map(id => `products/${id}`), ...externalProjects.map(item => `products/${item.id}`), 'labs', ...appIds.map(labRoute)];
export const base = import.meta.env.BASE_URL.replace(/\/$/, '');
export const asset = (path: string) => `${base}/${path}`;
export function page(locale: Locale, route = '') {
  if (locale === 'ru' && route === '404') return `${base}/404.html`;
  return `${base}/${[locale === 'en' ? 'en' : '', route].filter(Boolean).join('/')}${locale === 'en' || route ? '/' : ''}`;
}

export type Channel = 'stable' | 'beta' | 'alpha' | 'preview' | 'rc';
export type Release = { tag: string; date: string; url: string; channel: Channel; assets: { name: string; url: string }[] };
export const releasesByProduct = snapshot.products as Record<ProductId, Release[]>;
export const githubStats = snapshot.stats;
export const releases = productIds.flatMap(id => releasesByProduct[id].map(release => ({ ...release, id })))
  .sort((a, b) => b.date.localeCompare(a.date));
export const latest = (id: ProductId) => releasesByProduct[id][0];
export const version = (release: Release) => release.tag.replace(/^v(?=\d)/, '');
export const productVersion = (id: ProductId, release: Release) => {
  const revision = id === 'meshastick' && release.tag.match(/-PXL\.(\d+)$/i);
  return revision ? `PXL 0.${revision[1]}` : version(release);
};
export const channelLabel = (channel: Channel, locale: Locale) => ({
  stable: locale === 'ru' ? 'Стабильная' : 'Stable', beta: 'Beta', alpha: 'Alpha', preview: 'Preview', rc: 'RC',
})[channel];
export const formatDate = (date: string, locale: Locale) => new Intl.DateTimeFormat(locale, {
  dateStyle: 'medium', timeZone: 'UTC',
}).format(new Date(date));
