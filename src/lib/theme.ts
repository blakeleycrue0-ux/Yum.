import { useLayoutEffect } from 'react'

export type Surface = 'cream' | 'blue' | 'ink'
const COLORS: Record<Surface, string> = { cream: '#FAF7EF', blue: '#0342EA', ink: '#171717' }

/**
 * Sincroniza el color de fondo de html/body (--page-bg) y <meta name="theme-color">
 * con la pantalla activa: así Safari/PWA pintan la barra de estado, el notch y las
 * zonas inferiores con el mismo color que la interfaz, sin franjas.
 */
export function useSurface(surface: Surface) {
  useLayoutEffect(() => {
    const color = COLORS[surface]
    document.documentElement.style.setProperty('--page-bg', color)
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', color))
  }, [surface])
}
