import type { APIRoute } from 'astro';
import { renderSitemap } from '../../lib/feeds';

export const prerender = true;

export const GET: APIRoute = async () => {
  const body = await renderSitemap('en');
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
