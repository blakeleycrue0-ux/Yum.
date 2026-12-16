import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from 'react'
import { Art } from '../components/Art'
import { Logo } from '../components/Logo'
import { Reveal } from '../components/Reveal'
import { TextButton } from '../components/ui'
import { art } from '../assets'
import { useSurface } from '../lib/theme'
import { useGo } from '../lib/nav'
import { store } from '../lib/store'
import { signOut } from '../services/auth'
import './home.css'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

type Msg = { from: 'me' | 'yum'; text: string }

const PROMPTS = ['Una cena rápida']

export default function Home() {
  useSurface('cream')
  const go = useGo()
  const [menu, setMenu] = useState(false)
  const [text, setText] = useState('')
  const [thread, setThread] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const input = useRef<HTMLTextAreaElement>(null)
  const end = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [thread, typing])

  // El campo crece con el texto (hasta 5 líneas)
  useEffect(() => {
    const el = input.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`
  }, [text])

  const send = (value = text) => {
    const v = value.trim()
    if (!v || typing) return
    setThread((t) => [...t, { from: 'me', text: v }])
    setText('')
    setTyping(true)
    // DEMO: respuesta fija. Sustituir por el asistente real.
    timer.current = setTimeout(() => {
      setThread((t) => [...t, { from: 'yum', text: 'Modo demostración: el asistente de cocina aún no está conectado. Cuando lo esté, te responderá aquí.' }])
      setTyping(false)
    }, 1100)
  }
  const submit = (e: FormEvent) => { e.preventDefault(); send() }
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() }
  }

  const started = thread.length > 0

  return (
    <div className="home" data-tone="cream">
      <div className="home__shell" inert={menu || undefined} aria-hidden={menu || undefined}>
        <header className="home__top screen">
          <Logo width={72} />
          <TextButton className="tbtn--plain home__menu-btn" onClick={() => setMenu(true)} aria-haspopup="dialog">Menú</TextButton>
        </header>

        <main className="home__main screen">
          {!started ? (
            <div className="home__hero">
              <Reveal text={'¿Qué cocinamos\n*hoy?*'} className="display" delay={0.1} />
            </div>
          ) : (
            <div className="thread" aria-live="polite">
              {thread.map((m, i) => (
                <div key={i} className={`msg msg--${m.from}`}>
                  {m.from === 'yum' && <span className="msg__who serif">Yum.</span>}
                  <p>{m.text}</p>
                </div>
              ))}
              {typing && <div className="msg msg--yum"><span className="msg__who serif">Yum.</span><span className="dots dots--inline" aria-label="Yum. está escribiendo"><i /><i /><i /></span></div>}
              <div ref={end} />
            </div>
          )}
        </main>

        <div className="dock screen">
          {!started && (
            <ul className="suggest fade-up" style={d(0.55)}>
              <li><button type="button" onClick={() => go('/import')}>Importar una receta</button></li>
              <li><button type="button" onClick={() => go('/scan')}>Escanear mi nevera</button></li>
              {PROMPTS.map((p) => (
                <li key={p}><button type="button" onClick={() => send(p)}>{p}</button></li>
              ))}
            </ul>
          )}
          <form className="composer fade-up" style={d(0.7)} onSubmit={submit}>
            <textarea
              ref={input}
              rows={1}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKey}
              placeholder="Pregunta lo que quieras"
              aria-label="Escribe a Yum."
              enterKeyHint="send"
              autoComplete="off"
              autoCapitalize="sentences"
            />
            <button type="submit" className={`composer__send ${text.trim() ? 'is-ready' : ''}`} disabled={!text.trim() || typing} tabIndex={text.trim() ? 0 : -1}>
              Enviar
            </button>
          </form>
        </div>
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
    const esc = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose()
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
