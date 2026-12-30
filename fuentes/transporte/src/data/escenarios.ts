/** Datos inventados con los que se arma el ejemplo. Ninguna empresa, persona, matrícula ni teléfono es real. */

export type PaisId = 'uy'

export interface PersonaDemo {
  nombre: string
  documento: string
  telefono: string
}

export interface ClienteDemo {
  nombre: string
  /** Contacto que ve la administración: referente y teléfono. */
  contacto: string
}

export interface RutaDemo {
  origen: string
  destino: string
}

export interface CatalogoPais {
  id: PaisId
  nombre: string
  /** Texto corto para el selector de la portada. */
  detalle: string
  /** Prefijos de código: mantienen separada cada demostración. */
  prefijoViaje: string
  prefijoSolicitud: string
  /** Símbolo de moneda para los costos de mantenimiento. */
  moneda: string
  /** Ajusta los importes de servicio al orden de magnitud de cada país. */
  factorCosto: number
  /** Cómo se llama el documento de identidad del conductor. */
  etiquetaDocumento: string
  /** Los tres documentos que se controlan por vehículo. */
  documentosVehiculo: [string, string, string]
  /** Responsables internos de administración. */
  responsables: [string, string]
  /** Teléfono de la mesa de operaciones. */
  mesaOperaciones: string
  /** 8 conductores. El primero conduce la operación principal. */
  conductores: PersonaDemo[]
  /** 8 matrículas, en el formato de cada país. */
  matriculas: string[]
  /** 6 talleres para el historial de mantenimiento. */
  talleres: string[]
  /** 8 clientes. El índice 6 es el de la operación principal. */
  clientes: ClienteDemo[]
  /** 9 rutas. El índice 6 es la de la operación principal. */
  rutas: RutaDemo[]
  /** Lugar donde ocurre el incidente mecánico abierto. */
  lugarIncidente: string
  /** Lugar del corte de ruta que demoró una entrega. */
  lugarCorte: string
  /** Nombre del punto de retiro de la operación principal, para la tarea del conductor. */
  ciudadPrincipal: string
}

/* ------------------------------------------------------------------ */
/* Uruguay                                                             */
/* ------------------------------------------------------------------ */

const uruguay: CatalogoPais = {
  id: 'uy',
  nombre: 'Uruguay',
  detalle: 'Montevideo, litoral y norte del país.',
  prefijoViaje: 'V-',
  prefijoSolicitud: 'S-',
  moneda: '$',
  factorCosto: 1,
  etiquetaDocumento: 'Cédula',
  documentosVehiculo: ['SUCTA', 'Seguro obligatorio', 'Inspección técnica'],
  responsables: ['Valeria Rodríguez', 'Gonzalo Méndez'],
  mesaOperaciones: '092 000 107',
  conductores: [
    { nombre: 'Martín Ferreira', documento: '•.•••.876-2', telefono: '093 000 114' },
    { nombre: 'Silvana Pereyra', documento: '•.•••.104-6', telefono: '094 000 121' },
    { nombre: 'Diego Cabrera', documento: '•.•••.230-9', telefono: '095 000 128' },
    { nombre: 'Rodrigo Núñez', documento: '•.•••.447-1', telefono: '096 000 135' },
    { nombre: 'Alejandra Sosa', documento: '•.•••.712-4', telefono: '097 000 142' },
    { nombre: 'Fabián Rocha', documento: '•.•••.918-7', telefono: '098 000 149' },
    { nombre: 'Leticia Bermúdez', documento: '•.•••.663-0', telefono: '099 000 156' },
    { nombre: 'Néstor Olivera', documento: '•.•••.402-5', telefono: '091 000 163' },
  ],
  matriculas: [
    'SBA 4127',
    'SCB 8934',
    'SAD 2718',
    'SBC 6045',
    'SAE 3390',
    'SBD 1502',
    'SAF 7712',
    'SCE 2064',
  ],
  talleres: [
    'Taller propio',
    'Mecánica pesada',
    'Servicio oficial de la marca',
    'Técnico de frío',
    'Gomería',
    'Concesionario de camiones',
  ],
  clientes: [
    { nombre: 'Supermercados Almarena', contacto: 'Recepción CD, 092 000 170' },
    { nombre: 'Molino Santa Clarisa', contacto: 'Ana Duarte, 093 000 177' },
    { nombre: 'Distribuidora Tres Lomas', contacto: 'Depósito Rivera, 094 000 184' },
    { nombre: 'Frigorífico Los Teros', contacto: 'Planta Fray Bentos, 095 000 191' },
    { nombre: 'Forestal Monte Bravo', contacto: 'Predio, 096 000 198' },
    { nombre: 'Metalúrgica Herrán', contacto: 'Obra, 097 000 205' },
    { nombre: 'Cerámica Barro Alto', contacto: 'Portería fábrica, 098 000 212' },
    { nombre: 'Agroinsumos La Perdiz', contacto: 'Planta Paysandú, 099 000 219' },
  ],
  rutas: [
    { origen: 'Montevideo, Centro logístico', destino: 'Mercedes, Sucursal 4' },
    { origen: 'Tacuarembó, Molino', destino: 'Montevideo, Depósito Sayago' },
    { origen: 'Montevideo, Zona Franca', destino: 'Rivera, Centro de distribución' },
    { origen: 'Fray Bentos, Planta', destino: 'Montevideo, Puerto' },
    { origen: 'Tacuarembó, Predio forestal', destino: 'Fray Bentos, Puerto' },
    { origen: 'Paysandú, Planta', destino: 'Montevideo, Obra Punta Carretas' },
    { origen: 'Mercedes, Fábrica ruta 2 km 275', destino: 'Montevideo, Corralón Cerro' },
    { origen: 'Montevideo, Depósito Camino Carrasco', destino: 'Paysandú, Planta industrial' },
    { origen: 'Montevideo, Centro logístico', destino: 'Dolores, Sucursal 12' },
  ],
  lugarIncidente: 'ruta 26 km 42',
  lugarCorte: 'ruta 1 a la altura de Ecilda Paullier',
  ciudadPrincipal: 'Mercedes',
}

export const PAIS_POR_DEFECTO: PaisId = 'uy'
export function catalogo(_pais: PaisId = 'uy') {
  return uruguay
}
