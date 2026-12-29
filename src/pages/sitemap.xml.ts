// Mapa del sitio para buscadores: solo las páginas públicas que queremos que aparezcan.
import { PROTOTIPOS } from '../data/prototipos';
const PAGINAS = ['/', '/sistemas/', ...PROTOTIPOS.map((p) => `/sistemas/${p.slug}/`), '/nosotros/', '/academy/', '/academy/1a1/', '/academy/grupal/', '/recursos/'];
export const GET = () => new Response(
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${PAGINAS.map((p) => `  <url><loc>https://genideiacompany.com${p}</loc></url>`).join('\n')}\n</urlset>\n`,
  { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
);
