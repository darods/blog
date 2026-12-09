import type { Locale } from '../i18n';
import { SECTIONS, sectionDocs, type Section } from './content';

export type RouteSpec =
  | { kind: 'home' }
  | { kind: 'about' }
  | { kind: 'contact' }
  | { kind: 'list'; section: Section }
  | { kind: 'entry'; section: Section; id: string }
  | { kind: 'taxonomy'; tax: 'tags' | 'categories' };

export function routePath(spec: RouteSpec): string {
  if (spec.kind === 'home') return '';
  if (spec.kind === 'about') return 'about';
  if (spec.kind === 'contact') return 'contact';
  if (spec.kind === 'taxonomy') return spec.tax;
  if (spec.kind === 'list') return spec.section;
  const [, section, slug] = spec.id.split('/');
  return `${section}/${slug}`;
}

export async function pathsFor(locale: Locale) {
  const specs: RouteSpec[] = [
    { kind: 'home' },
    { kind: 'about' },
    { kind: 'contact' },
    { kind: 'taxonomy', tax: 'tags' },
    { kind: 'taxonomy', tax: 'categories' },
  ];

  for (const section of SECTIONS) {
    specs.push({ kind: 'list', section });
    const docs = await sectionDocs(locale, section);
    for (const doc of docs) specs.push({ kind: 'entry', section, id: doc.id });
  }

  return specs.map((spec) => {
    const route = routePath(spec);
    return {
      params: { slug: route === '' ? undefined : route },
      props: { locale, spec },
    };
  });
}
