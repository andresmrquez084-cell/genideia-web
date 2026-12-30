import { useSyncExternalStore } from 'react'

/** Nombre y color con los que se ve el sistema. Los cambia quien lo prueba. */
export const BASE = 'Arazá Cargas'
export const marca = { n: BASE, c: '#f5b800' }
let foto = { nombre: BASE }
const oyen = new Set<() => void>()

export function aplicarMarca() {
  const v = [1, 3, 5].map((i) => parseInt(marca.c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  const clara = 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] > 0.3
  document.documentElement.style.setProperty('--color-marca', marca.c)
  document.documentElement.style.setProperty('--color-marca-t', clara ? '#20221f' : '#ffffff')
  foto = { nombre: marca.n }
  oyen.forEach((f) => f())
}
export const useMarca = () => useSyncExternalStore((f) => (oyen.add(f), () => oyen.delete(f)), () => foto)
