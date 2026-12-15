import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Art } from '../components/Art'
import { Reveal } from '../components/Reveal'
import { Button, Field, TextButton } from '../components/ui'
import { art } from '../assets'
import { useSurface } from '../lib/theme'
import { useGo } from '../lib/nav'
import { DEMO_IMPORT, importRecipe, parseRecipeUrl, type ImportStage, type ImportedRecipe } from '../services/recipes'
import './import.css'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

const MESSAGES: Record<ImportStage, string> = {
  reading: 'Leyendo tu receta…',
  ingredients: 'Preparando los ingredientes…',
  finishing: 'Casi está listo…',
}
const PROGRESS: Record<ImportStage, number> = { reading: 0.25, ingredients: 0.6, finishing: 0.92 }

type Phase = { kind: 'form' } | { kind: 'processing'; stage: ImportStage } | { kind: 'done'; recipe: ImportedRecipe }

export default function Import() {
  useSurface('cream')
  const go = useGo()
  const [phase, setPhase] = useState<Phase>({ kind: 'form' })
  const [link, setLink] = useState('')
  const [touched, setTouched] = useState(false)
  const abort = useRef<AbortController | null>(null)

  useEffect(() => () => abort.current?.abort(), [])

  const parsed = parseRecipeUrl(link)
  const error =
    touched && !parsed.ok && parsed.reason !== 'empty'
      ? parsed.reason === 'unsupported'
        ? 'Por ahora aceptamos enlaces de TikTok, Instagram y YouTube.'
        : 'Eso no parece un enlace. Pégalo tal cual lo copiaste.'
      : undefined

  async function paste() {
    try {
      const t = await navigator.clipboard.readText()
      if (t) { setLink(t.trim()); setTouched(true) }
    } catch { /* sin permiso de portapapeles: el usuario puede pegar a mano */ }
  }

  async function start(e: FormEvent) {
    e.preventDefault()
    setTouched(true)
    if (!parsed.ok) return
    const ctl = new AbortController()
    abort.current = ctl
    setPhase({ kind: 'processing', stage: 'reading' })
    try {
      const recipe = await importRecipe(parsed.url.href, (stage) => setPhase({ kind: 'processing', stage }), ctl.signal)
      setPhase({ kind: 'done', recipe })
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setPhase({ kind: 'form' })
    }
  }
  const cancel = () => { abort.current?.abort(); setPhase({ kind: 'form' }) }

  if (phase.kind === 'processing') {
    return (
      <main className="screen proc" aria-live="polite" aria-busy="true">
        <div className="proc__art fade-in"><Art asset={art.whisk} reveal={false} /></div>
        <p className="proc__msg" key={phase.stage}><span>{MESSAGES[phase.stage]}</span></p>
        <div className="proc__bar" aria-hidden="true"><i style={{ '--p': PROGRESS[phase.stage] } as CSSProperties} /></div>
        {DEMO_IMPORT && <p className="small proc__demo">Procesamiento de demostración</p>}
        <TextButton className="proc__cancel tbtn--plain" onClick={cancel}>Cancelar</TextButton>
      </main>
    )
  }

  if (phase.kind === 'done') {
    return (
      <main className="screen done">
        <header className="imp__bar"><span /></header>
        <div className="done__head">
          <p className="eyebrow fade-up" style={d(0.1)}>{DEMO_IMPORT ? 'Demostración' : 'Importada'}</p>
          <Reveal text={'Tu receta\n*está lista.*'} className="display" delay={0.12} />
          <p className="lede fade-up" style={d(0.5)}>
            Aquí aparecerá la receta con sus ingredientes, pasos, raciones y precio estimado.
          </p>
        </div>
        <div className="imp__art imp__art--tomato" aria-hidden="true"><Art asset={art.tomato} delay={0.4} /></div>
        <div className="done__actions fade-up" style={d(0.7)}>
          <Button onClick={() => go('/home', { back: true })}>Volver al inicio</Button>
          <TextButton className="tbtn--plain" onClick={() => { setLink(''); setTouched(false); setPhase({ kind: 'form' }) }}>Añadir otra</TextButton>
        </div>
      </main>
    )
  }

  return (
    <main className="screen imp">
      <header className="imp__bar fade-in">
        <TextButton className="tbtn--plain" onClick={() => go('/home', { back: true })}>Volver</TextButton>
      </header>

      <section className="imp__head">
        <Reveal text={'Añade una\n*receta.*'} className="display" delay={0.08} />
        <p className="lede fade-up" style={d(0.5)}>Pega un enlace y Yum. hará el resto.</p>
      </section>

      <form className="imp__form fade-up" style={d(0.65)} onSubmit={start} noValidate>
        <Field
          label="Enlace del vídeo"
          type="url"
          name="url"
          inputMode="url"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          autoComplete="off"
          placeholder="tiktok.com/@…"
          value={link}
          onChange={(e) => { setLink(e.target.value); setTouched(true) }}
          error={error}
          hint="TikTok, Instagram o YouTube"
          action={<button type="button" className="imp__paste" onClick={paste}>Pegar</button>}
        />
        <Button type="submit" disabled={!parsed.ok}>Importar receta</Button>
        <p className="imp__alt">
          <TextButton type="button" disabled>Escribirla a mano<span className="soon">Pronto</span></TextButton>
          <TextButton type="button" disabled>Subir un archivo<span className="soon">Pronto</span></TextButton>
        </p>
      </form>

      <div className="imp__art" aria-hidden="true"><Art asset={art.skillet} delay={0.8} /></div>
    </main>
  )
}
