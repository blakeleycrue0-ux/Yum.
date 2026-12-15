/**
 * Altura visible real y teclado virtual.
 *  --app-h          altura del visualViewport (se encoge con el teclado en iOS)
 *  data-keyboard    "open" cuando el teclado ocupa parte de la pantalla
 * iOS Safari desplaza la página al enfocar un campo; aquí la devolvemos al sitio
 * para que la cabecera no desaparezca bajo la barra de estado.
 */
export function initViewport() {
  const root = document.documentElement
  const vv = window.visualViewport
  let base = window.innerHeight

  const update = () => {
    const h = vv ? vv.height : window.innerHeight
    root.style.setProperty('--app-h', `${Math.round(h)}px`)
    base = Math.max(base, window.innerHeight)
    const keyboard = vv ? base - vv.height > 120 : false
    root.dataset.keyboard = keyboard ? 'open' : 'closed'
    if (keyboard && vv && vv.offsetTop > 0) window.scrollTo(0, 0)
  }

  update()
  vv?.addEventListener('resize', update)
  vv?.addEventListener('scroll', update)
  window.addEventListener('orientationchange', () => {
    base = 0
    setTimeout(update, 250)
  })
  window.addEventListener('resize', () => {
    if (!vv) update()
  })
}
