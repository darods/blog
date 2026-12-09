import type { Locale } from '../i18n';
import { SECTIONS, SITE_TITLE, pageDoc, sectionDocs, entrySlug, type Doc, type Section } from './content';
import { absoluteUrl, localeHref } from './urls';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

interface FeedItem {
  title: string;
  href: string;
  date?: Date;
  weight?: number;
}

function sortItems(items: FeedItem[]): FeedItem[] {
  return [...items].sort((a, b) => {
    const weightA = a.weight ?? 0;
    const weightB = b.weight ?? 0;
    const setA = weightA !== 0;
    const setB = weightB !== 0;
    if (setA && setB && weightA !== weightB) return weightA - weightB;
    if (setA !== setB) return setA ? -1 : 1;
    const dateA = a.date?.getTime() ?? 0;
    const dateB = b.date?.getTime() ?? 0;
    if (dateA !== dateB) return dateB - dateA;
    return a.title < b.title ? -1 : a.title > b.title ? 1 : 0;
  });
}

function itemFrom(locale: Locale, section: Section, doc: Doc): FeedItem {
  return {
    title: doc.data.title,
    href: absoluteUrl(localeHref(locale, `${section}/${entrySlug(doc.id)}`)),
    date: doc.data.date,
    weight: doc.data.weight,
  };
}

export async function feedItems(locale: Locale, section: 'home' | Section): Promise<FeedItem[]> {
  if (section === 'home') {
    const groups = await Promise.all(SECTIONS.map((name) => sectionDocs(locale, name)));
    const contact = await pageDoc(locale, `${locale}/contact`);
    const items = groups.flatMap((docs, index) => docs.map((doc) => itemFrom(locale, SECTIONS[index]!, doc)));
    items.push({
      title: contact.data.title,
      href: absoluteUrl(localeHref(locale, 'contact')),
      date: contact.data.date,
      weight: contact.data.weight,
    });
    return sortItems(items);
  }
  const docs = await sectionDocs(locale, section);
  return sortItems(docs.map((doc) => itemFrom(locale, section, doc)));
}

export async function renderFeed(locale: Locale, section: 'home' | Section | 'about' | 'tags' | 'categories'): Promise<string> {
  const realSection = section === 'about' || section === 'tags' || section === 'categories' ? null : section;
  const items = realSection ? await feedItems(locale, realSection) : [];
  const self = absoluteUrl(
    section === 'home'
      ? locale === 'en'
        ? '/blog/index.xml'
        : '/blog/es/index.xml'
      : locale === 'en'
        ? `/blog/${section}/index.xml`
        : `/blog/es/${section}/index.xml`,
  );
  const link = absoluteUrl(localeHref(locale, section === 'home' ? '' : section));
  const latest = items.find((item) => item.date)?.date ?? new Date();
  const rows = items
    .map((item) => {
      const pub = item.date ? `<pubDate>${item.date.toUTCString()}</pubDate>` : '';
      return `<item><title>${escapeXml(item.title)}</title><link>${escapeXml(item.href)}</link><guid>${escapeXml(item.href)}</guid>${pub}</item>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="utf-8" standalone="yes"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(SITE_TITLE)}</title><link>${escapeXml(link)}</link><description>Recent content on ${escapeXml(SITE_TITLE)}</description><language>${locale}</language><lastBuildDate>${latest.toUTCString()}</lastBuildDate><atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>${rows}</channel></rss>`;
}

export async function pageUrls(locale: Locale): Promise<string[]> {
  const paths = ['', 'about', 'contact', 'tags', 'categories', ...SECTIONS.map((section) => section)];
  for (const section of SECTIONS) {
    const docs = await sectionDocs(locale, section);
    for (const doc of docs) paths.push(`${section}/${entrySlug(doc.id)}`);
  }
  return paths.map((route) => absoluteUrl(localeHref(locale, route)));
}

export async function renderSitemap(locale: Locale): Promise<string> {
  const urls = await pageUrls(locale);
  const body = urls
    .map(
      (loc) =>
        `<url><loc>${escapeXml(loc)}</loc><changefreq>monthly</changefreq><priority>0.5</priority></url>`,
    )
    .join('');
  return `<?xml version="1.0" encoding="utf-8" standalone="yes"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${body}</urlset>`;
}

export function renderSitemapIndex(): string {
  const en = absoluteUrl('/blog/en/sitemap.xml');
  const es = absoluteUrl('/blog/es/sitemap.xml');
  return `<?xml version="1.0" encoding="utf-8" standalone="yes"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${en}</loc></sitemap><sitemap><loc>${es}</loc></sitemap></sitemapindex>`;
}
