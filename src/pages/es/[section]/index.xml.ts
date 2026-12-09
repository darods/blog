import type { APIRoute } from 'astro';
import { renderFeed } from '../../../lib/feeds';

export const prerender = true;

const sections = ['about', 'certifications', 'experience', 'post', 'talks', 'tags', 'categories'] as const;

export function getStaticPaths() {
  return sections.map((section) => ({ params: { section } }));
}

export const GET: APIRoute = async ({ params }) => {
  const section = params.section as (typeof sections)[number];
  const body = await renderFeed('es', section);
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
