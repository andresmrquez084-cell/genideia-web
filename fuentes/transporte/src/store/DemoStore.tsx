import { ahoraIso } from '@/lib/reloj'
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { codigoDemostrativo, crearEstadoInicial } from '@/data/seed'
import { catalogo, type CatalogoPais } from '@/data/escenarios'
import type {
  DemoState,
  Documento,
  Evento,
  EstadoSolicitud,
  EstadoViaje,
  Incidente,
  Prioridad,
  Solicitud,
  TipoDocumento,
  TipoEvento,
  TipoIncidente,
  Viaje,
} from './types'

export function nuevoId(prefijo: string) {
  return `${prefijo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

/** Responsable de administración del escenario activo. */
function adminDe(s: DemoState) {
  return catalogo(s.pais).responsables[0]
}

/* ------------------------------------------------------------------ */

export interface DatosSolicitud {
  cliente: string
  origen: string
  destino: string
  tipoCarga: string
  pesoKg: number | null
  fechaSolicitada: string
  prioridad: Prioridad
  responsable: string
  observaciones: string
  estado?: EstadoSolicitud
}

export interface DatosViaje {
  cliente: string
  contactoCliente: string
  origen: string
  destino: string
  fecha: string
  horaEntregaEstimada: string
  tipoCarga: string
  prioridad: Prioridad
  pesoKg: number | null
  /** Se completa al confirmar la carga. */
  bultos?: number | null
  indicaciones: string
  vehiculoId: string | null
  conductorId: string | null
  solicitudId?: string | null
}

interface DemoContexto {
  state: DemoState
  /** Catálogo del escenario activo (país de la demostración). */
  escenario: CatalogoPais
  /** Código del viaje que hace de hilo conductor en el escenario activo. */
  codigoDemo: string
  crearSolicitud: (d: DatosSolicitud) => Solicitud
  actualizarSolicitud: (id: string, d: Partial<DatosSolicitud>) => void
  cambiarEstadoSolicitud: (id: string, estado: EstadoSolicitud) => void
  convertirEnViaje: (solicitudId: string, extra?: Partial<DatosViaje>) => Viaje | null

  crearViaje: (d: DatosViaje) => Viaje
  /** `silencioso` evita duplicar eventos cuando el cambio ya se registró aparte. */
  actualizarViaje: (id: string, d: Partial<DatosViaje>, silencioso?: boolean) => void
  asignarRecursos: (viajeId: string, vehiculoId: string | null, conductorId: string | null) => void
  cambiarEstadoViaje: (
    viajeId: string,
    estado: EstadoViaje,
    opciones?: { responsable?: string; detalle?: string; tipoEvento?: TipoEvento },
  ) => void
  agregarObservacion: (viajeId: string, texto: string, autor?: string) => void

  registrarIncidente: (d: {
    viajeId: string
    tipo: TipoIncidente
    comentario: string
    reportadoPor?: string
    preview?: string | null
    /** true cuando la imagen adjunta es generada por la demo, no una foto real. */
    simulado?: boolean
  }) => void
  cerrarIncidente: (id: string) => void

  agregarDocumento: (d: {
    tipo: TipoDocumento
    nombre: string
    viajeId?: string | null
    vehiculoId?: string | null
    conductorId?: string | null
    cliente?: string | null
    preview?: string | null
    subidoPor?: string
    simulado?: boolean
  }) => Documento

  setConductorActivo: (id: string) => void
  reiniciarDemo: () => void
  mutar: (fn: (s: DemoState) => DemoState, evento?: Omit<Evento, 'id' | 'fecha'>) => void
}

const Ctx = createContext<DemoContexto | null>(null)

/* ------------------------------------------------------------------ */

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(() => crearEstadoInicial())
  const escenario = catalogo(state.pais)
  const codigoDemo = codigoDemostrativo(state.pais)

  /** Agrega un evento al historial (siempre al inicio, orden descendente). */
  const registrarEvento = useCallback(
    (s: DemoState, e: Omit<Evento, 'id' | 'fecha'> & { fecha?: string }): DemoState => {
      const { fecha, ...resto } = e
      return {
        ...s,
        eventos: [
          { id: nuevoId('e'), fecha: fecha ?? ahoraIso(), ...resto },
          ...s.eventos,
        ],
      }
    },
    [],
  )

  /* ---------------- Solicitudes ---------------- */

  const crearSolicitud = useCallback<DemoContexto['crearSolicitud']>(
    (d) => {
      const numeros = state.solicitudes
        .map((s) => Number.parseInt(s.numero.replace(state.prefijoSolicitud, ''), 10))
        .filter((n) => !Number.isNaN(n))
      const siguiente = (numeros.length ? Math.max(...numeros) : 230) + 1
      const solicitud: Solicitud = {
        id: nuevoId('sol'),
        numero: `${state.prefijoSolicitud}${String(siguiente).padStart(4, '0')}`,
        cliente: d.cliente,
        origen: d.origen,
        destino: d.destino,
        tipoCarga: d.tipoCarga,
        pesoKg: d.pesoKg,
        fechaSolicitada: d.fechaSolicitada,
        prioridad: d.prioridad,
        estado: d.estado ?? 'Nueva',
        responsable: d.responsable,
        observaciones: d.observaciones,
        viajeId: null,
        creadaEn: ahoraIso(),
      }
      setState((s) =>
        registrarEvento(
          { ...s, solicitudes: [solicitud, ...s.solicitudes] },
          {
            tipo: 'Solicitud creada',
            descripcion: `${solicitud.numero}, ${solicitud.cliente}`,
            responsable: solicitud.responsable,
            viajeId: null,
            solicitudId: solicitud.id,
            vehiculoId: null,
          },
        ),
      )
      return solicitud
    },
    [state.solicitudes, state.prefijoSolicitud, registrarEvento],
  )

  const actualizarSolicitud = useCallback<DemoContexto['actualizarSolicitud']>(
    (id, d) => {
      setState((s) => {
        const sol = s.solicitudes.find((x) => x.id === id)
        if (!sol) return s
        return registrarEvento(
          {
            ...s,
            solicitudes: s.solicitudes.map((x) => (x.id === id ? { ...x, ...d } : x)),
          },
          {
            tipo: 'Solicitud actualizada',
            descripcion: `${sol.numero}, datos modificados`,
            responsable: d.responsable ?? sol.responsable,
            viajeId: null,
            solicitudId: id,
            vehiculoId: null,
          },
        )
      })
    },
    [registrarEvento],
  )

  const cambiarEstadoSolicitud = useCallback<DemoContexto['cambiarEstadoSolicitud']>(
    (id, estado) => {
      setState((s) => {
        const sol = s.solicitudes.find((x) => x.id === id)
        if (!sol || sol.estado === estado) return s
        return registrarEvento(
          { ...s, solicitudes: s.solicitudes.map((x) => (x.id === id ? { ...x, estado } : x)) },
          {
            tipo: 'Solicitud actualizada',
            descripcion: `${sol.numero} pasó a ${estado}`,
            responsable: sol.responsable,
            viajeId: null,
            solicitudId: id,
            vehiculoId: null,
          },
        )
      })
    },
    [registrarEvento],
  )

  /* ---------------- Viajes ---------------- */

  const construirViaje = (s: DemoState, d: DatosViaje): Viaje => {
    const numeros = s.viajes
      .map((v) => Number.parseInt(v.codigo.replace(s.prefijoViaje, ''), 10))
      .filter((n) => !Number.isNaN(n))
    const siguiente = (numeros.length ? Math.max(...numeros) : 2400) + 1
    return {
      id: nuevoId('vj'),
      codigo: `${s.prefijoViaje}${siguiente}`,
      solicitudId: d.solicitudId ?? null,
      cliente: d.cliente,
      contactoCliente: d.contactoCliente,
      origen: d.origen,
      destino: d.destino,
      fecha: d.fecha,
      horaEntregaEstimada: d.horaEntregaEstimada,
      vehiculoId: d.vehiculoId,
      conductorId: d.conductorId,
      estado: d.vehiculoId && d.conductorId ? 'Asignado' : 'Programado',
      prioridad: d.prioridad,
      tipoCarga: d.tipoCarga,
      bultos: null,
      pesoKg: d.pesoKg,
      indicaciones: d.indicaciones,
      contactoOperativo: {
        nombre: 'Mesa de operaciones',
        telefono: catalogo(s.pais).mesaOperaciones,
      },
      observaciones: [],
      creadoEn: ahoraIso(),
    }
  }

  /** Refleja la asignación en las fichas de vehículo y conductor. */
  const aplicarAsignacion = (s: DemoState, viaje: Viaje): DemoState => ({
    ...s,
    vehiculos: s.vehiculos.map((v) => {
      if (v.id === viaje.vehiculoId) {
        return {
          ...v,
          estado: v.estado === 'Disponible' ? 'Asignado' : v.estado,
          conductorId: viaje.conductorId ?? v.conductorId,
        }
      }
      // Un conductor no puede quedar figurando en dos vehículos a la vez.
      if (viaje.conductorId && v.conductorId === viaje.conductorId) {
        return { ...v, conductorId: null }
      }
      return v
    }),
    conductores: s.conductores.map((c) =>
      c.id === viaje.conductorId
        ? {
            ...c,
            vehiculoId: viaje.vehiculoId ?? c.vehiculoId,
            proximaTarea: `Retiro en ${viaje.origen.split(/[—,]/)[0].trim()}`,
          }
        : c,
    ),
  })

  const crearViaje = useCallback<DemoContexto['crearViaje']>(
    (d) => {
      // El viaje se construye fuera del updater para poder devolverlo al
      // componente que lo creó (y así navegar a su detalle).
      const viaje = construirViaje(state, d)
      setState((s) => {
        let next: DemoState = { ...s, viajes: [viaje, ...s.viajes] }
        next = aplicarAsignacion(next, viaje)
        next = registrarEvento(next, {
          tipo: 'Viaje programado',
          descripcion: `${viaje.codigo}, ${viaje.origen} a ${viaje.destino}`,
          responsable: adminDe(s),
          viajeId: viaje.id,
          solicitudId: viaje.solicitudId,
          vehiculoId: viaje.vehiculoId,
        })
        return next
      })
      return viaje
    },
    [state, registrarEvento],
  )

  const convertirEnViaje = useCallback<DemoContexto['convertirEnViaje']>(
    (solicitudId, extra) => {
      const sol = state.solicitudes.find((x) => x.id === solicitudId)
      if (!sol || sol.viajeId) return null
      const viaje = construirViaje(state, {
        cliente: sol.cliente,
        contactoCliente: extra?.contactoCliente ?? 'A confirmar con el cliente',
        origen: sol.origen,
        destino: sol.destino,
        fecha: extra?.fecha ?? sol.fechaSolicitada,
        horaEntregaEstimada: extra?.horaEntregaEstimada ?? '18:00',
        tipoCarga: sol.tipoCarga,
        prioridad: sol.prioridad,
        // El peso declarado en la solicitud queda como peso previsto del viaje.
        pesoKg: extra?.pesoKg ?? sol.pesoKg,
        indicaciones: extra?.indicaciones ?? sol.observaciones,
        vehiculoId: extra?.vehiculoId ?? null,
        conductorId: extra?.conductorId ?? null,
        solicitudId,
      })
      setState((s) => {
        let next: DemoState = {
          ...s,
          viajes: [viaje, ...s.viajes],
          solicitudes: s.solicitudes.map((x) =>
            x.id === solicitudId ? { ...x, estado: 'Convertida en viaje', viajeId: viaje.id } : x,
          ),
        }
        next = aplicarAsignacion(next, viaje)
        next = registrarEvento(next, {
          tipo: 'Viaje programado',
          descripcion: `${viaje.codigo} generado desde ${sol.numero}`,
          responsable: sol.responsable,
          viajeId: viaje.id,
          solicitudId,
          vehiculoId: viaje.vehiculoId,
        })
        return next
      })
      return viaje
    },
    [state, registrarEvento],
  )

  const actualizarViaje = useCallback<DemoContexto['actualizarViaje']>(
    (id, d, silencioso) => {
      setState((s) => {
        const viaje = s.viajes.find((v) => v.id === id)
        if (!viaje) return s
        const cambioFecha = d.fecha !== undefined && d.fecha !== viaje.fecha
        const actualizado = { ...viaje, ...d }
        let next: DemoState = {
          ...s,
          viajes: s.viajes.map((v) => (v.id === id ? actualizado : v)),
        }
        if (silencioso) return next
        next = registrarEvento(next, {
          tipo: cambioFecha ? 'Programación modificada' : 'Estado actualizado',
          descripcion: cambioFecha
            ? `${viaje.codigo} reprogramado`
            : `${viaje.codigo}, datos del viaje modificados`,
          responsable: adminDe(s),
          viajeId: id,
          solicitudId: viaje.solicitudId,
          vehiculoId: actualizado.vehiculoId,
        })
        return next
      })
    },
    [registrarEvento],
  )

  const asignarRecursos = useCallback<DemoContexto['asignarRecursos']>(
    (viajeId, vehiculoId, conductorId) => {
      setState((s) => {
        const viaje = s.viajes.find((v) => v.id === viajeId)
        if (!viaje) return s
        const vehiculo = s.vehiculos.find((v) => v.id === vehiculoId)
        const conductor = s.conductores.find((c) => c.id === conductorId)
        const actualizado: Viaje = {
          ...viaje,
          vehiculoId,
          conductorId,
          estado:
            viaje.estado === 'Programado' && vehiculoId && conductorId ? 'Asignado' : viaje.estado,
        }
        let next: DemoState = {
          ...s,
          viajes: s.viajes.map((v) => (v.id === viajeId ? actualizado : v)),
        }
        next = aplicarAsignacion(next, actualizado)
        if (vehiculo) {
          next = registrarEvento(next, {
            tipo: 'Vehículo asignado',
            descripcion: `${vehiculo.matricula} asignado a ${viaje.codigo}`,
            responsable: adminDe(s),
            viajeId,
            solicitudId: viaje.solicitudId,
            vehiculoId: vehiculo.id,
          })
        }
        if (conductor) {
          next = registrarEvento(next, {
            tipo: 'Conductor asignado',
            descripcion: `${conductor.nombre} asignado a ${viaje.codigo}`,
            responsable: adminDe(s),
            viajeId,
            solicitudId: viaje.solicitudId,
            vehiculoId,
          })
        }
        return next
      })
    },
    [registrarEvento],
  )

  const cambiarEstadoViaje = useCallback<DemoContexto['cambiarEstadoViaje']>(
    (viajeId, estado, opciones) => {
      setState((s) => {
        const viaje = s.viajes.find((v) => v.id === viajeId)
        if (!viaje || viaje.estado === estado) return s

        const enRuta = estado !== 'Entregado' && estado !== 'Cancelado' && estado !== 'Programado'
        const finalizado = estado === 'Entregado' || estado === 'Cancelado'

        let next: DemoState = {
          ...s,
          viajes: s.viajes.map((v) => (v.id === viajeId ? { ...v, estado } : v)),
          vehiculos: s.vehiculos.map((v) => {
            if (v.id !== viaje.vehiculoId) return v
            if (v.estado === 'En mantenimiento' || v.estado === 'Fuera de servicio') return v
            if (finalizado) {
              return {
                ...v,
                estado: 'Disponible',
                viajesRealizados:
                  estado === 'Entregado' ? v.viajesRealizados + 1 : v.viajesRealizados,
              }
            }
            return { ...v, estado: enRuta ? 'En viaje' : 'Asignado' }
          }),
          conductores: s.conductores.map((c) => {
            if (c.id !== viaje.conductorId) return c
            if (c.estado === 'Licencia') return c
            if (finalizado) {
              return { ...c, estado: 'Disponible', proximaTarea: 'Sin asignación' }
            }
            return { ...c, estado: enRuta ? 'En viaje' : c.estado, proximaTarea: `${viaje.codigo}, ${estado}` }
          }),
        }

        const tipo: TipoEvento =
          opciones?.tipoEvento ??
          (estado === 'Entregado'
            ? 'Entrega confirmada'
            : estado === 'En carga'
              ? 'Retiro confirmado'
              : estado === 'Carga confirmada'
                ? 'Carga confirmada'
                : estado === 'En camino al retiro'
                  ? 'Viaje iniciado'
                  : 'Estado actualizado')

        next = registrarEvento(next, {
          tipo,
          descripcion: opciones?.detalle ?? `${viaje.codigo} pasó a ${estado}`,
          responsable:
            opciones?.responsable ??
            s.conductores.find((c) => c.id === viaje.conductorId)?.nombre ??
            adminDe(s),
          viajeId,
          solicitudId: viaje.solicitudId,
          vehiculoId: viaje.vehiculoId,
        })
        return next
      })
    },
    [registrarEvento],
  )

  const agregarObservacion = useCallback<DemoContexto['agregarObservacion']>(
    (viajeId, texto, autor) => {
      setState((s) => {
        const viaje = s.viajes.find((v) => v.id === viajeId)
        if (!viaje) return s
        const quien =
          autor ?? s.conductores.find((c) => c.id === viaje.conductorId)?.nombre ?? adminDe(s)
        let next: DemoState = {
          ...s,
          viajes: s.viajes.map((v) =>
            v.id === viajeId
              ? {
                  ...v,
                  observaciones: [
                    ...v.observaciones,
                    { id: nuevoId('ob'), fecha: ahoraIso(), autor: quien, texto },
                  ],
                }
              : v,
          ),
        }
        next = registrarEvento(next, {
          tipo: 'Observación registrada',
          descripcion: `${viaje.codigo}, ${texto.slice(0, 80)}`,
          responsable: quien,
          viajeId,
          solicitudId: viaje.solicitudId,
          vehiculoId: viaje.vehiculoId,
        })
        return next
      })
    },
    [registrarEvento],
  )

  /* ---------------- Documentos e incidentes ---------------- */

  const agregarDocumento = useCallback<DemoContexto['agregarDocumento']>(
    (d) => {
      const doc: Documento = {
        id: nuevoId('doc'),
        tipo: d.tipo,
        nombre: d.nombre,
        viajeId: d.viajeId ?? null,
        cliente: d.cliente ?? null,
        vehiculoId: d.vehiculoId ?? null,
        conductorId: d.conductorId ?? null,
        fecha: ahoraIso(),
        preview: d.preview ?? null,
        simulado: d.simulado ?? false,
        subidoPor: d.subidoPor ?? adminDe(state),
      }
      setState((s) => {
        const viaje = s.viajes.find((v) => v.id === doc.viajeId)
        const completo: Documento = {
          ...doc,
          cliente: doc.cliente ?? viaje?.cliente ?? null,
          vehiculoId: doc.vehiculoId ?? viaje?.vehiculoId ?? null,
          conductorId: doc.conductorId ?? viaje?.conductorId ?? null,
        }
        return registrarEvento(
          { ...s, documentos: [completo, ...s.documentos] },
          {
            tipo: doc.tipo === 'Remito' ? 'Remito cargado' : 'Documento cargado',
            descripcion: `${doc.nombre}${viaje ? ` adjuntado a ${viaje.codigo}` : ''}`,
            responsable: doc.subidoPor,
            viajeId: doc.viajeId,
            solicitudId: viaje?.solicitudId ?? null,
            vehiculoId: completo.vehiculoId,
          },
        )
      })
      return doc
    },
    [state, registrarEvento],
  )

  const registrarIncidente = useCallback<DemoContexto['registrarIncidente']>(
    (d) => {
      setState((s) => {
        const viaje = s.viajes.find((v) => v.id === d.viajeId)
        if (!viaje) return s
        const quien =
          d.reportadoPor ??
          s.conductores.find((c) => c.id === viaje.conductorId)?.nombre ??
          adminDe(s)

        const docId = d.preview ? nuevoId('doc') : null
        const documentos: Documento[] = docId
          ? [
              {
                id: docId,
                tipo: 'Reporte de incidente',
                nombre: `${d.tipo}, ${viaje.codigo}`,
                viajeId: viaje.id,
                cliente: viaje.cliente,
                vehiculoId: viaje.vehiculoId,
                conductorId: viaje.conductorId,
                fecha: ahoraIso(),
                preview: d.preview ?? null,
                simulado: d.simulado ?? false,
                subidoPor: quien,
              },
              ...s.documentos,
            ]
          : s.documentos

        const incidente: Incidente = {
          id: nuevoId('inc'),
          viajeId: d.viajeId,
          tipo: d.tipo,
          comentario: d.comentario,
          fecha: ahoraIso(),
          estado: 'Abierto',
          reportadoPor: quien,
          documentoId: docId,
        }

        let next: DemoState = {
          ...s,
          documentos,
          incidentes: [incidente, ...s.incidentes],
          viajes: s.viajes.map((v) =>
            v.id === d.viajeId && v.estado !== 'Entregado' && v.estado !== 'Cancelado'
              ? { ...v, estado: 'Con incidente' }
              : v,
          ),
        }
        next = registrarEvento(next, {
          tipo: 'Incidente registrado',
          descripcion: `${d.tipo} en ${viaje.codigo}`,
          responsable: quien,
          viajeId: d.viajeId,
          solicitudId: viaje.solicitudId,
          vehiculoId: viaje.vehiculoId,
        })
        return next
      })
    },
    [registrarEvento],
  )

  const cerrarIncidente = useCallback<DemoContexto['cerrarIncidente']>(
    (id) => {
      setState((s) => {
        const inc = s.incidentes.find((i) => i.id === id)
        if (!inc || inc.estado === 'Cerrado') return s
        const viaje = s.viajes.find((v) => v.id === inc.viajeId)
        return registrarEvento(
          {
            ...s,
            incidentes: s.incidentes.map((i) => (i.id === id ? { ...i, estado: 'Cerrado' } : i)),
          },
          {
            tipo: 'Estado actualizado',
            descripcion: `Incidente "${inc.tipo}" cerrado${viaje ? ` en ${viaje.codigo}` : ''}`,
            responsable: adminDe(s),
            viajeId: inc.viajeId,
            solicitudId: viaje?.solicitudId ?? null,
            vehiculoId: viaje?.vehiculoId ?? null,
          },
        )
      })
    },
    [registrarEvento],
  )

  const setConductorActivo = useCallback((id: string) => {
    setState((s) => ({ ...s, conductorActivoId: id }))
  }, [])

  const reiniciarDemo = useCallback(() => setState(crearEstadoInicial()), [])

  /** Cambio directo sobre el estado, con su registro en el historial. */
  const mutar = useCallback<DemoContexto['mutar']>(
    (fn, evento) => setState((s) => (evento ? registrarEvento(fn(s), evento) : fn(s))),
    [registrarEvento],
  )

  const value = useMemo<DemoContexto>(
    () => ({
      state,
      escenario,
      codigoDemo,
      crearSolicitud,
      actualizarSolicitud,
      cambiarEstadoSolicitud,
      convertirEnViaje,
      crearViaje,
      actualizarViaje,
      asignarRecursos,
      cambiarEstadoViaje,
      agregarObservacion,
      registrarIncidente,
      cerrarIncidente,
      agregarDocumento,
      setConductorActivo,
      reiniciarDemo,
      mutar,
    }),
    [
      state,
      escenario,
      codigoDemo,
      crearSolicitud,
      actualizarSolicitud,
      cambiarEstadoSolicitud,
      convertirEnViaje,
      crearViaje,
      actualizarViaje,
      asignarRecursos,
      cambiarEstadoViaje,
      agregarObservacion,
      registrarIncidente,
      cerrarIncidente,
      agregarDocumento,
      setConductorActivo,
      reiniciarDemo,
      mutar,
    ],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDemo() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useDemo debe usarse dentro de <DemoProvider>')
  return ctx
}
