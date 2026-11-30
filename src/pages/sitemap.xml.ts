import type { APIRoute } from 'astro';
import { locales } from '../data/products';
import { contentRoutes, page } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const items = contentRoutes.flatMap(route => {
    const ru = new URL(page('ru', route), site).href;
    const en = new URL(page('en', route), site).href;
    const alternate = `<xhtml:link rel="alternate" hreflang="ru" href="${ru}"/><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${ru}"/>`;
    return locales.map(locale => `<url><loc>${locale === 'ru' ? ru : en}</loc>${alternate}</url>`);
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${items.join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
