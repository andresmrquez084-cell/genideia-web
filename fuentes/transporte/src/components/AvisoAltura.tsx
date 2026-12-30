import type { Ruta, Vehiculo } from '@/store/types'
import { metros } from '@/lib/geo'

export const AvisoAltura = ({ ruta, camion }: { ruta: Ruta; camion: Vehiculo }) => (
  <p role="alert" className="rounded-md bg-danger px-4 py-3 text-[15.5px] font-medium text-white">{camion.matricula} no pasa: mide {metros(camion.altoM)} y en {ruta.altoDonde} hay {metros(ruta.altoMax!)}.</p>
)
