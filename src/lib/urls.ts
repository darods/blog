import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Locale } from '../i18n';

export function withBase(assetPath: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = assetPath.replace(/^\.\//, '').replace(/^\//, '');
  return `${base}/${clean}`;
}

export function assetUrl(src: string | undefined): string | undefined {
  if (!src) return undefined;
  const raw = src.trim();
  if (!raw) return undefined;
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:')) return raw;
  return withBase(raw);
}

export function localeHref(locale: Locale, route = ''): string {
  const cleaned = route.replace(/^\/+|\/+$/g, '');
  const href = cleaned ? getRelativeLocaleUrl(locale, cleaned) : getRelativeLocaleUrl(locale);
  return href.endsWith('/') ? href : `${href}/`;
}

export function absoluteUrl(href: string): string {
  if (/^https?:\/\//i.test(href)) return href;
  const site = (import.meta.env.SITE ?? 'https://darods.github.io').replace(/\/$/, '');
  return `${site}${href.startsWith('/') ? href : `/${href}`}`;
}

export function isCurrent(route: string, section: string): boolean {
  return route === section || route.startsWith(`${section}/`);
}

export function feedHref(locale: Locale, name: 'home' | string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const prefix = locale === 'en' ? base : `${base}/${locale}`;
  if (name === 'home') return `${prefix}/index.xml`;
  return `${prefix}/${name}/index.xml`;
}
