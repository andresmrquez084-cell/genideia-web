/** El ejemplo siempre arranca hoy a las 10:40, así las horas de los datos cierran sin importar cuándo se abra. */
const base = new Date()
base.setHours(10, 40, 0, 0)
const abierto = Date.now()
export const ahora = () => base.getTime() + (Date.now() - abierto)
export const ahoraIso = () => new Date(ahora()).toISOString()
