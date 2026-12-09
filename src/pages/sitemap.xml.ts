import type { APIRoute } from 'astro';
import { renderSitemapIndex } from '../lib/feeds';

export const prerender = true;

export const GET: APIRoute = () => {
  return new Response(renderSitemapIndex(), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
