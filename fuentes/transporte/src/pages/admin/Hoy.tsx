import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useDemo } from '@/store/DemoStore'
import { buscarConductor, buscarVehiculo, viajesDelDia } from '@/store/selectores'
import { fechaLarga, hora } from '@/lib/format'
import { ahoraIso } from '@/lib/reloj'
import { AVANCE, ciudadDe, enRuta, noPasa, rutaDeViaje } from '@/lib/geo'
import { pendientes } from '@/lib/pendientes'
import { Mapa, type Marca } from '@/components/Mapa'
import { cx } from '@/components/ui/primitives'
import { BadgeViaje } from '@/components/admin/comunes'

export default function Hoy() {
  const { state } = useDemo()
  const calle = state.viajes.filter((v) => AVANCE[v.estado] !== undefined)
  const [sel, setSel] = useState('vj-2')
  const elegido = calle.find((v) => v.id === sel)
  const lista = pendientes(state)
  const espera = viajesDelDia(state).filter((v) => ['Programado', 'Asignado'].includes(v.estado))
  const marcas: Marca[] = calle.flatMap((v) => {
    const r = rutaDeViaje(state, v)
    if (!r) return []
    const [x, y] = enRuta(r, ciudadDe(v.origen), AVANCE[v.estado]!)
    return [{ id: v.id, x, y, texto: v.codigo, elegido: v.id === sel, tono: v.estado === 'Con incidente' ? 'mal' : noPasa(r, buscarVehiculo(state, v.vehiculoId)) ? 'aviso' : 'normal', titulo: `${v.codigo}, ${v.cliente}` } as Marca]
  }).sort((a, b) => Number(!!a.elegido) - Number(!!b.elegido))

  return (
    <div className="anim-in">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h1 className="text-[28px] leading-tight font-bold">{fechaLarga(ahoraIso())}</h1>
        <p className="text-[16px] text-ink-soft">{calle.length} camiones en la calle y {espera.length} por salir</p>
      </header>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_370px]">
        <section className="panel order-2 overflow-hidden lg:order-1 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(310px,1fr)]">
          <div className="flex items-center bg-[#e3e8e6] p-2"><Mapa rutas={state.rutas} elegida={elegido && rutaDeViaje(state, elegido)?.id} marcas={marcas} onMarca={setSel} className="mx-auto block max-h-[620px] w-full" /></div>
          <div className="flex flex-col border-line lg:border-l">
            <h2 className="px-4 pt-4 pb-2 text-[18px] font-bold">En la calle ahora</h2>
            <ul>
              {calle.map((v) => {
                const on = v.id === sel
                const c = buscarVehiculo(state, v.vehiculoId)
                return (
                  <li key={v.id} className={cx('border-t border-line-soft', on && 'bg-fondo-alt shadow-[inset_4px_0_0_var(--color-marca)]')}>
                    <button type="button" onClick={() => setSel(v.id)} aria-expanded={on} className="block w-full px-4 py-3 text-left">
                      <span className="flex items-center justify-between gap-2"><strong className="text-[16px]">{ciudadDe(v.origen)} a {ciudadDe(v.destino)}</strong><span className="font-mono shrink-0 text-ink-soft">{v.codigo}</span></span>
                      <span className="mt-1 flex items-center justify-between gap-2 text-[14.5px] text-ink-soft"><span className="truncate">{buscarConductor(state, v.conductorId)?.nombre}, <span className="font-mono">{c?.matricula}</span></span><BadgeViaje estado={v.estado} /></span>
                    </button>
                    {on && (
                      <div className="anim-in px-4 pb-4 text-[15px]">
                        <p>{v.cliente}. {v.tipoCarga}. Entrega a las {v.horaEntregaEstimada}.</p>
                        <Link to={`/admin/viajes/${v.id}`} className="mt-2 inline-flex min-h-10 items-center gap-1.5 font-semibold underline underline-offset-4">Abrir el viaje <ArrowRight className="h-4 w-4" /></Link>
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
            {espera.map((v) => (
              <Link key={v.id} to={`/admin/viajes/${v.id}`} className="flex min-h-12 items-center justify-between gap-2 border-t border-line-soft px-4 py-2 text-[15px] hover:bg-hover"><span>Sale {hora(v.fecha)}: {ciudadDe(v.origen)} a {ciudadDe(v.destino)}</span><span className="font-mono text-ink-soft">{v.codigo}</span></Link>
            ))}
            <p className="mt-auto border-t border-line-soft px-4 py-3 text-[13.5px] text-ink-faint">La posición es la última que marcó cada conductor.</p>
          </div>
        </section>
        <section className="panel order-1 lg:order-2">
          <h2 className="px-4 pt-4 pb-2 text-[18px] font-bold">Para resolver ({lista.length})</h2>
          <ul>
            {lista.map((p) => (
              <li key={p.id} className="border-t border-line-soft">
                <Link to={p.ruta} className="block px-4 py-3 hover:bg-hover">
                  <strong className={cx('block text-[16px] leading-snug', p.mal && 'text-danger')}>{p.titulo}</strong>
                  <span className="mt-0.5 line-clamp-2 text-[14.5px] text-ink-soft">{p.detalle}</span>
                  <span className="mt-1 inline-block text-[14.5px] font-semibold underline underline-offset-4">{p.accion}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
