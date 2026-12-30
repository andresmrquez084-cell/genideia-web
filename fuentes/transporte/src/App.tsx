import { MemoryRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { DemoProvider } from '@/store/DemoStore'
import { ToastProvider } from '@/components/ui/Toast'
import { ScrollAlInicio } from '@/components/ScrollAlInicio'
import { Cabecera } from '@/components/Cabecera'
import { Recorrido } from '@/recorrido'
import Seguimiento from '@/pages/Seguimiento'
import Hoy from '@/pages/admin/Hoy'
import Solicitudes from '@/pages/admin/Solicitudes'
import SolicitudDetalle from '@/pages/admin/SolicitudDetalle'
import Viajes from '@/pages/admin/Viajes'
import ViajeDetalle from '@/pages/admin/ViajeDetalle'
import Rutas from '@/pages/admin/Rutas'
import Encomiendas from '@/pages/admin/Encomiendas'
import Flota from '@/pages/admin/Flota'
import Conductores from '@/pages/admin/Conductores'
import Documentos from '@/pages/admin/Documentos'
import Mantenimiento from '@/pages/admin/Mantenimiento'
import Historial from '@/pages/admin/Historial'
import ConductorInicio from '@/pages/conductor/ConductorInicio'
import ConductorViaje from '@/pages/conductor/ConductorViaje'

export default function App() {
  return (
    <DemoProvider>
      <ToastProvider>
        <MemoryRouter initialEntries={['/admin']}>
          <ScrollAlInicio />
          <Recorrido />
          <Cabecera />
          <Routes>
            <Route path="/seguimiento" element={<Seguimiento />} />
            <Route path="/admin" element={<Oficina />}>
              <Route index element={<Hoy />} />
              <Route path="solicitudes" element={<Solicitudes />} />
              <Route path="solicitudes/:id" element={<SolicitudDetalle />} />
              <Route path="viajes" element={<Viajes />} />
              <Route path="viajes/:id" element={<ViajeDetalle />} />
              <Route path="rutas" element={<Rutas />} />
              <Route path="encomiendas" element={<Encomiendas />} />
              <Route path="flota" element={<Flota />} />
              <Route path="conductores" element={<Conductores />} />
              <Route path="documentos" element={<Documentos />} />
              <Route path="mantenimiento" element={<Mantenimiento />} />
              <Route path="historial" element={<Historial />} />
            </Route>
            <Route path="/conductor" element={<Telefono />}>
              <Route index element={<ConductorInicio />} />
              <Route path="viaje/:id" element={<ConductorViaje />} />
            </Route>
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </DemoProvider>
  )
}

const Oficina = () => (
  <main className="mx-auto w-full max-w-[1400px] px-4 pt-5 pb-28 lg:px-6 lg:pt-7 lg:pb-12"><Outlet /></main>
)

/** Lo que ve el conductor en su teléfono. En computadora se muestra al ancho de un celular. */
const Telefono = () => (
  <main className="mx-auto w-full max-w-[520px] px-4 py-5 lg:my-7 lg:rounded-xl lg:border lg:border-line lg:bg-fondo-alt lg:px-5"><Outlet /></main>
)
