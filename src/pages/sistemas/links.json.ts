// Soluciones y áreas para el armador de links del CRM: así nunca queda una lista vieja copiada a mano.
import { PROTOTIPOS } from '../../data/prototipos';
export const GET = () => new Response(JSON.stringify(PROTOTIPOS.map((p) => ({ slug: p.slug, rubro: p.sector, nombre: p.nombre, areas: p.areas.map((a) => [a.id, a.titulo]) }))), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
