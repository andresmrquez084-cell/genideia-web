// Opciones de "Armá tu sistema". Cada rubro abre un sistema navegable de su sector (ver src/scripts/sistemas.js).
export const PROBLEMAS = [
  { id: 'mensajes', n: 'Mensajes', p: 'Respondo tarde los mensajes' }, { id: 'agenda', n: 'Agenda', p: 'Se me enreda la agenda' },
  { id: 'stock', n: 'Stock', p: 'No sé qué stock me queda' }, { id: 'cobros', n: 'Cobros', p: 'Persigo a los que me deben' },
  { id: 'tablero', n: 'Tablero', p: 'No sé cómo viene el negocio' },
];
export const RUBROS = [
  { id: 'turnos', n: 'Estética o consultorio', sis: 'asistente' }, { id: 'tienda', n: 'Comercio', sis: 'ventas' }, { id: 'socios', n: 'Gimnasio', sis: 'socios' },
  { id: 'pedidos', n: 'Distribuidora', sis: 'pedidos' }, { id: 'viajes', n: 'Transporte', sis: 'viajes' }, { id: 'camaras', n: 'Hospedaje', sis: 'camaras' }, { id: 'genideia', n: 'Otro', sis: 'crm' },
];
