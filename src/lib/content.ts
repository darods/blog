import fs from 'node:fs';
import path from 'node:path';
import { getCollection, getEntry, render } from 'astro:content';
import type { Locale } from '../i18n';
import type { CalendarDate } from './text';

export const SITE_TITLE = 'Daniel Rodríguez';
export const SITE_DESCRIPTION = "The last theme you'll ever need. Maybe.";
export const DEFAULT_IMAGE = '/images/cyberpunk-vr-girl-scifi-lp.jpg';
export const GITHUB = 'https://github.com/darods';
export const LINKEDIN = 'https://www.linkedin.com/in/darods/';
export const HOME_LIMITS = { experience: 8, projects: 7, talks: 6 } as const;

export const SECTIONS = ['experience', 'post', 'talks', 'certifications'] as const;
export type Section = (typeof SECTIONS)[number];

export interface DocData {
  title: string;
  description?: string;
  date?: Date;
  featured_image?: string;
  weight?: number;
  start?: string;
  end?: string;
  image?: string;
  issuer?: string;
  credential_id?: string;
  body_classes?: string;
  omit_header_text?: boolean;
  type?: string;
}

export interface Doc {
  id: string;
  body?: string;
  filePath?: string;
  data: DocData;
}

let files: Map<string, string> | null = null;

function contentFiles(): Map<string, string> {
  if (files) return files;
  files = new Map();
  const root = path.join(process.cwd(), 'src/content');
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(md|mdx)$/i.test(entry.name)) {
        const rel = path.relative(root, full).replace(/\\/g, '/');
        files!.set(rel.replace(/\.(md|mdx)$/i, '').toLowerCase(), full);
      }
    }
  };
  walk(root);
  return files;
}

export function sourcePath(doc: Doc): string {
  if (doc.filePath && fs.existsSync(doc.filePath)) return doc.filePath;
  const indexed = contentFiles().get(doc.id.toLowerCase());
  if (!indexed) throw new Error(`No source file for content id ${doc.id}`);
  return indexed;
}

export function fieldDate(doc: Doc, field: 'date' | 'start' | 'end'): CalendarDate | null {
  const raw = fs.readFileSync(sourcePath(doc), 'utf8');
  const front = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const block = front?.[1] ?? '';
  const match = block.match(new RegExp(`^${field}:\\s*["']?(\\d{4})-(\\d{2})-(\\d{2})`, 'm'));
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]), d: Number(match[3]) };
}

export function sortDocs<T extends Doc>(docs: T[]): T[] {
  return [...docs].sort((a, b) => {
    const weightA = a.data.weight ?? 0;
    const weightB = b.data.weight ?? 0;
    const setA = weightA !== 0;
    const setB = weightB !== 0;
    if (setA && setB && weightA !== weightB) return weightA - weightB;
    if (setA !== setB) return setA ? -1 : 1;
    const dateA = a.data.date?.getTime() ?? 0;
    const dateB = b.data.date?.getTime() ?? 0;
    if (dateA !== dateB) return dateB - dateA;
    return a.data.title < b.data.title ? -1 : a.data.title > b.data.title ? 1 : 0;
  });
}

export async function sectionDocs(locale: Locale, section: Section): Promise<Doc[]> {
  const all = (await getCollection(section)) as Doc[];
  return sortDocs(all.filter((doc) => doc.id.startsWith(`${locale}/`) && !doc.id.endsWith('/_index')));
}

export async function pageDoc(locale: Locale, id: string): Promise<Doc> {
  if (!id.startsWith(`${locale}/`)) throw new Error(`Page ${id} is not in ${locale}`);
  const entry = (await getEntry('pages', id)) as Doc | undefined;
  if (!entry) throw new Error(`Missing page ${id}`);
  return entry;
}

export async function entryDoc(section: Section, id: string): Promise<Doc> {
  const entry = (await getEntry(section, id)) as Doc | undefined;
  if (!entry) throw new Error(`Missing ${section} entry ${id}`);
  return entry;
}

export async function renderDoc(doc: Doc) {
  return render(doc as never);
}

export function entrySlug(id: string): string {
  return id.split('/').pop() ?? id;
}

export interface MenuItem {
  section: string;
  title: string;
}

const MENU_SECTIONS = ['about', 'certifications', 'experience', 'post', 'talks'] as const;

export async function menuItems(locale: Locale): Promise<MenuItem[]> {
  const items = await Promise.all(
    MENU_SECTIONS.map(async (section) => {
      const id = section === 'about' ? `${locale}/about/_index` : `${locale}/${section}/_index`;
      const page = await pageDoc(locale, id);
      return { section, title: page.data.title };
    }),
  );
  return items.sort((a, b) => (a.title < b.title ? -1 : a.title > b.title ? 1 : 0));
}
