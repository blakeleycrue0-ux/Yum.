import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, type NavigateOptions } from 'react-router-dom'

type VT = { startViewTransition?: (cb: () => void) => unknown }

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Ejecuta un cambio de estado dentro de una View Transition si el navegador la soporta. */
export function transition(update: () => void, dir: 'forward' | 'back' = 'forward') {
  const doc = document as Document & VT
  if (!doc.startViewTransition || reduced()) return update()
  document.documentElement.dataset.vt = dir
  doc.startViewTransition(() => flushSync(update))
}

/** navigate() con transición suave entre pantallas. */
export function useGo() {
  const navigate = useNavigate()
  return useCallback(
    (to: string, opts?: NavigateOptions & { back?: boolean }) =>
      transition(() => navigate(to, opts), opts?.back ? 'back' : 'forward'),
    [navigate],
  )
}
