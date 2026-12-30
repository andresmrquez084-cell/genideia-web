import type { Encomienda, MensajeRemito, Ruta } from '@/store/types'
import type { CatalogoPais } from './escenarios'
import { previewDocumento } from './preview'

type Iso = (dias: number, hora?: string) => string

/** Biblioteca de rutas. Las localidades son reales; las novedades y restricciones son inventadas. */
export function armarRutas(iso: Iso, chofer: string[], oficina: [string, string]): Ruta[] {
  let n = 0
  const nov = (dias: number, hora: string, autor: string, tipo: Ruta['novedades'][0]['tipo'], lugar: string, texto: string, vigente = false) => ({ id: `nv-${++n}`, fecha: iso(dias, hora), autor, tipo, lugar, texto, vigente })
  return [
    {
      id: 'mercedes', puntas: ['Montevideo', 'Mercedes'], paso: ['Montevideo', 'Libertad', 'Ecilda Paullier', 'Rosario', 'Cardona', 'Mercedes'], por: 'Rutas 1 y 2', km: 278, horas: '4 h', estado: 'Con precaución',
      altoMax: null, altoDonde: '', pesoMax: '45 t', acceso: 'En la fábrica se entra por el portón de atrás. Portería pide remito firmado.',
      novedades: [
        nov(-1, '11:30', chofer[0], 'Obstrucción', 'Ecilda Paullier', 'Corte de un carril por arreglo. Se pasa de a uno, contar 30 a 70 minutos más.', true),
        nov(-26, '15:10', chofer[3], 'Observación', 'Cardona', 'La balanza de Cardona atiende hasta las 18:00.'),
        nov(-74, '09:20', chofer[0], 'Estado del camino', 'Entrada a Mercedes', 'Pozos arreglados. Se puede circular normal.'),
      ],
    },
    {
      id: 'paysandu', puntas: ['Montevideo', 'Paysandú'], paso: ['Montevideo', 'Libertad', 'San José', 'Trinidad', 'Young', 'Paysandú'], por: 'Rutas 1 y 3', km: 378, horas: '5 h 30', estado: 'Normal',
      altoMax: 4, altoDonde: 'el galpón de carga de Paysandú', pesoMax: '45 t', acceso: 'El galpón de carga tiene 4,00 m de alto. Con más altura hay que descargar afuera, solo de mañana.',
      novedades: [
        nov(-9, '16:45', chofer[6], 'Altura o peso', 'Galpón de carga de Paysandú', 'Bajaron el portón nuevo: quedó en 4,00 m. No entra el semi alto.', true),
        nov(-40, '08:10', oficina[0], 'Observación', 'Trinidad', 'Estación con lugar para dormir y duchas, abierta toda la noche.'),
      ],
    },
    {
      id: 'rivera', puntas: ['Montevideo', 'Rivera'], paso: ['Montevideo', 'Canelones', 'Florida', 'Durazno', 'Paso de los Toros', 'Tacuarembó', 'Rivera'], por: 'Ruta 5', km: 500, horas: '7 h', estado: 'Normal',
      altoMax: null, altoDonde: '', pesoMax: '45 t', acceso: 'Descarga con autoelevador del cliente. Reservar turno el día antes.',
      novedades: [
        nov(-5, '13:25', chofer[5], 'Obra', 'Paso de los Toros', 'Terminó la obra. Ya no hay banderillero.'),
        nov(-31, '12:00', chofer[5], 'Observación', 'Rivera', 'En temporada alta la entrada a la ciudad demora. Llegar antes de las 11:00.'),
      ],
    },
    {
      id: 'tacuarembo', puntas: ['Tacuarembó', 'Montevideo'], paso: ['Tacuarembó', 'Paso de los Toros', 'Durazno', 'Florida', 'Canelones', 'Montevideo'], por: 'Ruta 5', km: 390, horas: '5 h 30', estado: 'Normal',
      altoMax: 4.2, altoDonde: 'la tolva del molino', pesoMax: '45 t', acceso: 'Pesar en la balanza de ingreso antes de descargar.',
      novedades: [nov(-18, '07:50', chofer[1], 'Observación', 'Molino', 'Los lunes hay fila de tolva: conviene llegar 05:30.')],
    },
    {
      id: 'monte', puntas: ['Tacuarembó', 'Fray Bentos'], paso: ['Tacuarembó', 'Tambores', 'Paysandú', 'Young', 'Fray Bentos'], por: 'Rutas 26, 3 y 24', km: 318, horas: '5 h', estado: 'Cortada',
      altoMax: 4.3, altoDonde: 'el camino vecinal', pesoMax: '38 t', acceso: 'Los últimos 12 km son de tierra. Si llovió, solo con doble tracción.',
      novedades: [
        nov(0, '09:10', chofer[4], 'Obstrucción', 'Ruta 26, km 42', 'Camión nuestro detenido en la banquina. Se pasa con cuidado.', true),
        nov(0, '07:30', oficina[1], 'Estado del camino', 'Camino vecinal, km 12', 'Llovió toda la noche: el camino está cerrado hasta que seque.', true),
        nov(-52, '17:40', chofer[4], 'Estado del camino', 'Camino vecinal, km 12', 'Barro blando. Entré vacío y salí con ayuda del tractor.'),
      ],
    },
    {
      id: 'fraybentos', puntas: ['Fray Bentos', 'Montevideo'], paso: ['Fray Bentos', 'Mercedes', 'Cardona', 'Rosario', 'Ecilda Paullier', 'Libertad', 'Montevideo'], por: 'Rutas 2 y 1', km: 309, horas: '4 h 30', estado: 'Con precaución',
      altoMax: null, altoDonde: '', pesoMax: '45 t', acceso: 'En el puerto se entra con turno. Llevar precinto y registro de temperatura.',
      novedades: [nov(-1, '11:30', chofer[0], 'Obstrucción', 'Ecilda Paullier', 'Corte de un carril por arreglo. Se pasa de a uno.', true)],
    },
    {
      id: 'dolores', puntas: ['Montevideo', 'Dolores'], paso: ['Montevideo', 'Libertad', 'Ecilda Paullier', 'Rosario', 'Cardona', 'Dolores'], por: 'Rutas 1, 2 y 105', km: 284, horas: '4 h 15', estado: 'Con precaución',
      altoMax: 3.5, altoDonde: 'el portón de la sucursal', pesoMax: '24 t', acceso: 'La sucursal recibe de 09:00 a 13:00. Portón de 3,50 m: solo entran los camiones chicos.',
      novedades: [
        nov(-1, '11:30', chofer[0], 'Obstrucción', 'Ecilda Paullier', 'Corte de un carril por arreglo. Se pasa de a uno.', true),
        nov(-60, '10:05', chofer[3], 'Altura o peso', 'Portón de la sucursal', 'Medí el portón: 3,50 m justos.'),
      ],
    },
  ]
}

export function armarEncomiendas(iso: Iso, mat: string[]): Encomienda[] {
  let n = 0
  const mov = (dias: number, hora: string, bulto: string, texto: string, quien: string) => ({ id: `mv-${++n}`, fecha: iso(dias, hora), bulto, texto, quien })
  const dep = 'Depósito Montevideo'
  const arma = (num: string, remitente: string, destinatario: string, telefono: string, destino: string, ingreso: string, que: [string, number][], origen = 'Montevideo'): Encomienda => {
    const codigo = `E-${num}`
    const bultos = que.map(([q, kg], i) => ({ codigo: `${codigo}-${i + 1}`, que: q, kg, estado: 'En depósito' as const, lugar: origen === 'Montevideo' ? dep : `Agencia ${origen}` }))
    return { id: codigo, codigo, remitente, destinatario, telefono, origen, destino, ingreso, bultos, entrega: null, movimientos: bultos.map((b) => ({ ...mov(0, '08:00', b.codigo, `Ingresó en ${b.lugar}`, 'Mostrador'), fecha: ingreso })) }
  }
  const a = arma('7041', 'Repuestos Don Evaristo', 'Nadia Píriz', '091 000 331', 'Dolores', iso(-1, '17:20'), [['Caja con filtros', 9], ['Caja con pastillas', 14], ['Tubo de escape', 11]])
  for (const i of [0, 1]) {
    a.bultos[i] = { ...a.bultos[i], estado: 'En camión', lugar: mat[3] }
    a.movimientos.unshift(mov(0, '09:48', a.bultos[i].codigo, `Subió al camión ${mat[3]}`, 'Rodrigo Núñez'))
  }
  const b = arma('7042', 'Librería Tres Puntos', 'Florencia Abreu', '092 000 344', 'Paysandú', iso(0, '08:35'), [['Caja de libros', 18], ['Caja de libros', 17]])
  const c = arma('7043', 'Óptica Mirasol', 'Hernán Sosa Lago', '093 000 357', 'Mercedes', iso(-3, '16:05'), [['Caja chica, frágil', 2]])
  c.bultos[0] = { ...c.bultos[0], estado: 'Entregado', lugar: 'Mercedes' }
  c.movimientos.unshift(mov(-1, '17:40', c.bultos[0].codigo, 'Entregado a Hernán Sosa Lago', 'Agencia Mercedes'), mov(-1, '15:02', c.bultos[0].codigo, 'Llegó a Agencia Mercedes', 'Agencia Mercedes'), mov(-1, '07:48', c.bultos[0].codigo, `Subió al camión ${mat[0]}`, 'Martín Ferreira'))
  c.entrega = { fecha: iso(-1, '17:40'), recibio: 'Hernán Sosa Lago', firma: 'M10 44C22 8 34 8 30 40S48 20 58 34s14-22 26-8-4 24 12 16 20-26 34-18 8 22 26 14 22-14 40-10' }
  const d = arma('7044', 'Ferretería El Remache', 'Walter Cuadro', '094 000 362', 'Tacuarembó', iso(-2, '10:15'), [['Bomba de agua', 23], ['Rollo de manguera', 8]])
  d.bultos = d.bultos.map((x) => ({ ...x, estado: 'En agencia', lugar: 'Agencia Tacuarembó' }))
  d.movimientos.unshift(...d.bultos.flatMap((x) => [mov(-1, '14:12', x.codigo, 'Llegó a Agencia Tacuarembó', 'Agencia Tacuarembó'), mov(-1, '06:20', x.codigo, `Subió al camión ${mat[1]}`, 'Silvana Pereyra')]))
  const e = arma('7045', 'Textil Aguaribay', 'Boutique Lucía', '095 000 379', 'Rivera', iso(0, '09:10'), [['Bolsa con ropa', 6], ['Bolsa con ropa', 7], ['Percheros', 12]])
  const f = arma('7046', 'Vivero La Chirca', 'Omar Techera', '096 000 383', 'Paysandú', iso(0, '09:50'), [['Cajón de plantines', 15]])
  return [a, b, e, f, d, c]
}

export function armarBandeja(clientes: CatalogoPais['clientes']): MensajeRemito[] {
  return [
    { id: 'wa-1', conductorId: 'cd-6', viajeId: 'vj-3', hora: '10:32', numero: '00133-C firmado', preview: previewDocumento('Remito 00133-C', clientes[2].nombre) },
    { id: 'wa-2', conductorId: 'cd-3', viajeId: 'vj-4', hora: '10:18', numero: '00138-A', preview: previewDocumento('Remito 00138-A', clientes[3].nombre) },
  ]
}
