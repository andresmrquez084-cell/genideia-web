// Qué sistema se abre en cada edificio de la maqueta y en cada rubro.
import { SISTEMAS, montar } from './sistemas.js';
const mk = (id, sis, o = {}) => ({ id, sis, titulo: SISTEMAS[sis].nombre, bajada: SISTEMAS[sis].resumen, origen: SISTEMAS[sis].origen, mount(el) { return montar(el, sis, o); } });
export const DEMOS = {
  turnos: mk('turnos', 'asistente', { variante: 'salud' }), viajes: mk('viajes', 'viajes'), socios: mk('socios', 'socios'),
  tienda: mk('tienda', 'ventas'), pedidos: mk('pedidos', 'pedidos'), camaras: mk('camaras', 'camaras'), genideia: mk('genideia', 'crm'),
};
