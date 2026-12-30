import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDemo } from '@/store/DemoStore'
import { escanear, puestos } from '@/lib/encomiendas'
import { BASE, aplicarMarca, marca } from '@/marca'

declare const Guia: { init: (cfg: unknown) => void }

/** Conecta el sistema con la guía común de los prototipos (nombre, color y recorrido). */
export function Recorrido() {
  const demo = useDemo()
  const navigate = useNavigate()
  const ref = useRef({ demo, navigate })
  ref.current = { demo, navigate }
  const listo = useRef(false)
  useEffect(() => {
    if (listo.current) return
    listo.current = true
    const va = (to: string, state?: unknown) => ref.current.navigate(to, { state })
    const ver = (q: string) => setTimeout(() => document.querySelector(q)?.scrollIntoView({ block: 'center' }), 60)
    let viaje = ''
    Object.assign(window, { va })
    Guia.init({
      neg: marca, base: BASE, tu: 'tu empresa', sistema: 'el sistema de transporte', ph: 'Escribilo y elegí tu color', fin: 'Se adapta a tus camiones, tus rutas y la forma en que ya trabajás.',
      col: [['#f5b800', 'Amarillo'], ['#c8401e', 'Naranja'], ['#1f5fa8', 'Azul'], ['#1d6b3c', 'Verde'], ['#2b2e33', 'Negro']],
      marca: aplicarMarca,
      antes() { ref.current.demo.reiniciarDemo() },
      pasos: [
        { t: 'Un cliente pidió un transporte y ya está aprobado. Con un toque, el pedido se convierte en viaje.', b: 'Convertir en viaje', a: '[data-paso=convertir]', go: () => va('/admin/solicitudes/sol-8') },
        { t: 'Elegís camión y conductor. Este mide 4,10 m y el galpón tiene 4,00: el sistema avisa antes de que salga.', b: 'Poner uno que pase', go() { viaje = ref.current.demo.convertirEnViaje('sol-8')?.id ?? 'vj-6'; va(`/admin/viajes/${viaje}?asignar=1`, { vehiculo: 'vh-8', conductor: 'cd-7' }) } },
        { t: 'Cada ruta tiene su ficha: alturas, cortes y lo que contó el último que pasó.', b: 'Ver al conductor', go() { ref.current.demo.asignarRecursos(viaje, 'vh-1', 'cd-1'); va('/admin/rutas?ruta=paysandu') } },
        { t: 'El conductor ve en su teléfono qué le toca. Marca cada paso y manda la foto del remito.', b: 'Ver encomiendas', go() { ref.current.demo.setConductorActivo('cd-1'); va('/conductor/viaje/vj-7') } },
        { t: 'Esta encomienda tiene tres bultos y subieron dos. Se ve enseguida cuál quedó en el depósito.', b: 'Escanear el que falta', a: '[data-paso=bulto-3]', go() { va('/admin/encomiendas?e=E-7041'); ver('[data-paso=bulto-3]') } },
        { t: 'Ya viajan los tres juntos. Quedó anotado quién lo subió y a qué hora.', b: 'Ver como cliente', go() { ref.current.demo.mutar((s) => { const e = s.encomiendas[0]; return escanear(s, 'E-7041-3', puestos(s, e).find((p) => p.va === e.destino)!) }) } },
        { t: 'Tu cliente pone el código y ve dónde está. No tiene que llamar.', go: () => va('/seguimiento', { codigo: 'E-7041' }) },
      ],
    })
  }, [])
  return null
}
