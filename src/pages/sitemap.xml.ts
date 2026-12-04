import type { APIRoute } from 'astro';
import { site, u } from '../data/site';
import { servicios } from '../data/services';

// Mapa del sitio: la portada, las páginas principales y cada trabajo (sale solo de los datos del sitio).
export const GET: APIRoute = ({ site: origin }) => {
  const base = (origin ?? new URL('http://localhost:4321')).origin;
  const hoy = new Date().toISOString().slice(0, 10);
  const rutas = [
    { p: '/', prio: '1.0' },
    { p: '/work/', prio: '0.9' },
    { p: '/servicios/', prio: '0.9' },
    ...servicios.map((s) => ({ p: `/servicios/${s.slug}/`, prio: '0.9' })),
    { p: '/contact/', prio: '0.7' },
    ...site.projects.filter((p: any) => p.case).map((p: any) => ({ p: `/work/${p.slug}/`, prio: '0.8' })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((r) => `  <url><loc>${base}${u(r.p)}</loc><lastmod>${hoy}</lastmod><priority>${r.prio}</priority></url>`).join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
