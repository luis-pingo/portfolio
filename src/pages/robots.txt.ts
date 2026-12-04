import type { APIRoute } from 'astro';
import { u } from '../data/site';

export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL('http://localhost:4321')).origin;
  const body = `User-agent: *
Allow: /

Sitemap: ${base}${u('/sitemap.xml')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
