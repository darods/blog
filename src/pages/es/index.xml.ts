import type { APIRoute } from 'astro';
import { renderFeed } from '../../lib/feeds';

export const prerender = true;

export const GET: APIRoute = async () => {
  const body = await renderFeed('es', 'home');
  return new Response(body, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
