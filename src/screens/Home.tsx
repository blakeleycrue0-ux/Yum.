import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Art } from '../components/Art'
import { Logo } from '../components/Logo'
import { Reveal } from '../components/Reveal'
import { TextButton } from '../components/ui'
import { art, type Art as ArtAsset } from '../assets'
import { useSurface } from '../lib/theme'
import { useGo } from '../lib/nav'
import { store } from '../lib/store'
import { signOut } from '../services/auth'
import './home.css'

const greeting = () => {
  const h = new Date().getHours()
  return h < 6 ? 'Buenas noches' : h < 13 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'
}
const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

type Msg = { from: 'me' | 'yum'; text: string }

export default function Home() {
  useSurface('cream')
  const go = useGo()
  const [menu, setMenu] = useState(false)
  const [text, setText] = useState('')
  const [thread, setThread] = useState<Msg[]>([])
  const input = useRef<HTMLInputElement>(null)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [thread])

  const ask = (e: FormEvent) => {
    e.preventDefault()
    const v = text.trim()
    if (!v) return
    setThread((t) => [
      ...t,
      { from: 'me', text: v },
      { from: 'yum', text: 'Modo demostración: el asistente de cocina aún no está conectado. Cuando lo esté, responderá aquí.' },
    ])
    setText('')
  }

  const actions: { label: string; hint: string; art: ArtAsset; onClick: () => void }[] = [
    { label: 'Importar una receta', hint: 'Desde un enlace de vídeo', art: art.knife, onClick: () => go('/import') },
    { label: 'Escanear mi nevera', hint: 'Descubre qué cocinar', art: art.bag, onClick: () => go('/scan') },
    { label: 'Preguntar a Yum.', hint: 'Dudas, ideas, sustituciones', art: art.whisk, onClick: () => input.current?.focus() },
  ]

  return (
    <div className="home" data-tone="cream">
      <div className="home__shell" inert={menu || undefined} aria-hidden={menu || undefined}>
        <header className="home__top screen">
          <Logo width={72} />
          <TextButton className="tbtn--plain home__menu-btn" onClick={() => setMenu(true)} aria-haspopup="dialog">Menú</TextButton>
        </header>

        <main className="home__main screen">
          {thread.length === 0 ? (
            <div className="home__hero">
              <p className="eyebrow fade-up" style={d(0.1)}>{greeting()}</p>
              <Reveal text={'¿Qué cocinamos\n*hoy?*'} className="display" delay={0.15} />
              <ul className="home__actions">
                {actions.map((a, i) => (
                  <li key={a.label} className="fade-up" style={d(0.5 + i * 0.1)}>
                    <button type="button" className="row" onClick={a.onClick}>
                      <span className="row__art" aria-hidden="true"><Art asset={a.art} reveal={false} /></span>
                      <span className="row__text">
                        <span className="serif row__label">{a.label}</span>
                        <span className="small">{a.hint}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="thread" aria-live="polite">
              {thread.map((m, i) => (
                <p key={i} className={`msg msg--${m.from}`}>{m.text}</p>
              ))}
              <div ref={end} />
            </div>
          )}
        </main>

        <form className="composer screen fade-up" style={d(0.8)} onSubmit={ask}>
          <div className="composer__box">
            <input
              ref={input}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="¿Qué te apetece cocinar?"
              aria-label="Pregunta a Yum."
              enterKeyHint="send"
              autoComplete="off"
            />
            <button type="submit" className={`composer__send ${text.trim() ? 'is-ready' : ''}`} disabled={!text.trim()} tabIndex={text.trim() ? 0 : -1}>
              Enviar
            </button>
          </div>
        </form>
      </div>

      <MenuPanel open={menu} onClose={() => setMenu(false)} onSignOut={() => { signOut(); go('/login', { replace: true, back: true }) }} />
    </div>
  )
}

const MENU_ITEMS = ['Mis recetas', 'Lista de la compra', 'Menú semanal', 'Ajustes']

function MenuPanel({ open, onClose, onSignOut }: { open: boolean; onClose: () => void; onSignOut: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const session = store.getSession()

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLElement>('button')?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    document.documentElement.style.setProperty('--page-bg', '#0342EA')
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', '#0342EA'))
    return () => {
      window.removeEventListener('keydown', esc)
      document.documentElement.style.setProperty('--page-bg', '#FAF7EF')
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', '#FAF7EF'))
      prev?.focus?.()
    }
  }, [open, onClose])

  return (
    <div ref={ref} className={`menu ${open ? 'is-open' : ''}`} data-tone="blue" role="dialog" aria-modal="true" aria-label="Menú" aria-hidden={!open} inert={!open || undefined}>
      <div className="menu__inner screen">
        <header className="menu__top">
          <Logo tone="cream" width={72} />
          <TextButton className="tbtn--plain" onClick={onClose}>Cerrar</TextButton>
        </header>
        <nav>
          <ul className="menu__list">
            {MENU_ITEMS.map((x, i) => (
              <li key={x} style={{ '--i': i } as CSSProperties}>
                <span className="serif menu__item">{x}</span>
                <span className="menu__soon">Pronto</span>
              </li>
            ))}
          </ul>
        </nav>
        <footer className="menu__foot">
          <p className="small">{session?.email}</p>
          <TextButton onClick={onSignOut}>Cerrar sesión</TextButton>
        </footer>
        <Art asset={art.garlicInv} className="menu__art" reveal={false} />
      </div>
    </div>
  )
}
