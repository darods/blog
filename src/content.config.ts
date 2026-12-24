import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const optionalDate = z.preprocess((value) => {
  if (value == null || value === '') return undefined;
  if (value instanceof Date) return value;
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}, z.date().optional());

const optionalText = z.preprocess((value) => {
  if (value == null || value === '') return undefined;
  if (value instanceof Date) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, '0');
    const day = String(value.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value);
}, z.string().optional());

const schema = z.object({
  title: z.string(),
  description: optionalText,
  date: optionalDate,
  featured_image: optionalText,
  weight: z.number().optional(),
  start: optionalText,
  end: optionalText,
  image: optionalText,
  issuer: optionalText,
  credential_id: optionalText,
  body_classes: optionalText,
  omit_header_text: z.boolean().optional(),
  type: optionalText,
  repo: optionalText,
  tags: z.array(z.string()).optional(),
});

function idOf(entry: string) {
  return entry.replace(/\.(md|mdx)$/i, '').toLowerCase();
}

function collection(pattern: string | string[]) {
  return defineCollection({
    loader: glob({ pattern, base: './src/content', generateId: ({ entry }) => idOf(entry) }),
    schema,
  });
}

const pages = collection([
  '*/_index.md',
  '*/about/_index.md',
  '*/contact.{md,mdx}',
  '*/experience/_index.md',
  '*/post/_index.md',
  '*/talks/_index.md',
  '*/certifications/_index.md',
]);

const experience = collection('*/experience/[!_]*.{md,mdx}');
const post = collection('*/post/[!_]*.{md,mdx}');
const talks = collection('*/talks/[!_]*.{md,mdx}');
const certifications = collection('*/certifications/[!_]*.{md,mdx}');

export const collections = { pages, experience, post, talks, certifications };
