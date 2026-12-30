import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Al cambiar de ruta, la vista vuelve arriba. */
export function ScrollAlInicio() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}
