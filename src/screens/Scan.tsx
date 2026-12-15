import { useCallback, useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { Reveal } from '../components/Reveal'
import { Button, TextButton } from '../components/ui'
import { useSurface } from '../lib/theme'
import { useGo } from '../lib/nav'
import { store } from '../lib/store'
import { DEMO_VISION, detectIngredients } from '../services/vision'
import './scan.css'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

type Cam = 'starting' | 'live' | 'blocked'
type Item = { id: number; name: string; leaving?: boolean }

export default function Scan() {
  const [photo, setPhoto] = useState<{ url: string; blob: Blob } | null>(null)
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo.url) }, [photo])
  return photo
    ? <Review photo={photo} onRetake={() => setPhoto(null)} />
    : <Camera onPhoto={(blob) => setPhoto({ blob, url: URL.createObjectURL(blob) })} />
}

/* ───────── Cámara ───────── */
function Camera({ onPhoto }: { onPhoto: (b: Blob) => void }) {
  useSurface('ink')
  const go = useGo()
  const video = useRef<HTMLVideoElement>(null)
  const stream = useRef<MediaStream | null>(null)
  const file = useRef<HTMLInputElement>(null)
  const [cam, setCam] = useState<Cam>('starting')
  const [shutter, setShutter] = useState(false)

  const stop = () => { stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null }

  const start = useCallback(async () => {
    setCam('starting')
    if (!navigator.mediaDevices?.getUserMedia) return setCam('blocked')
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1440 } },
        audio: false,
      })
      stream.current = s
      if (video.current) { video.current.srcObject = s; await video.current.play().catch(() => {}) }
      setCam('live')
    } catch { setCam('blocked') }
  }, [])

  useEffect(() => { start(); return stop }, [start])

  function capture() {
    const v = video.current
    if (!v || !v.videoWidth) return
    const c = document.createElement('canvas')
    c.width = v.videoWidth; c.height = v.videoHeight
    c.getContext('2d')!.drawImage(v, 0, 0)
    setShutter(true)
    c.toBlob((b) => { if (b) { stop(); onPhoto(b) } }, 'image/jpeg', 0.86)
  }

  function picked(e: FormEvent<HTMLInputElement>) {
    const f = e.currentTarget.files?.[0]
    if (f) { stop(); onPhoto(f) }
  }

  if (cam === 'blocked') {
    return (
      <main className="screen cam-blocked" data-tone="cream" style={{ background: 'var(--cream)' }}>
        <CamSurfaceFix />
        <header className="imp__bar"><TextButton className="tbtn--plain" onClick={() => go('/home', { back: true })}>Volver</TextButton></header>
        <div className="cam-blocked__body">
          <Reveal text={'Necesitamos\ntu *cámara.*'} className="display" delay={0.1} />
          <p className="lede fade-up" style={d(0.5)}>Actívala en los ajustes del navegador, o elige una foto que ya tengas de tu nevera.</p>
          <div className="cam-blocked__actions fade-up" style={d(0.65)}>
            <Button onClick={start}>Probar de nuevo</Button>
            <Button variant="outline" onClick={() => file.current?.click()}>Elegir una foto</Button>
          </div>
        </div>
        <input ref={file} type="file" accept="image/*" hidden onChange={picked} />
      </main>
    )
  }

  return (
    <main className="cam" data-tone="blue">
      <video ref={video} className={`cam__video ${cam === 'live' ? 'is-live' : ''}`} playsInline muted autoPlay aria-label="Vista previa de la cámara" />
      {shutter && <div className="cam__flash" aria-hidden="true" />}

      <header className="cam__top">
        <button type="button" className="cam__pill" onClick={() => go('/home', { back: true })}>Cerrar</button>
      </header>

      <p className="cam__hint fade-up" style={d(0.5)} role="status">
        {cam === 'starting' ? 'Abriendo la cámara…' : 'Abre la nevera y encuadra todo el interior'}
      </p>

      <footer className="cam__bottom">
        <button type="button" className="cam__pill" onClick={() => file.current?.click()}>Fototeca</button>
        <button type="button" className="cam__shutter" aria-label="Hacer foto" onClick={capture} disabled={cam !== 'live'}><i /></button>
        <span className="cam__spacer" />
      </footer>
      <input ref={file} type="file" accept="image/*" hidden onChange={picked} />
    </main>
  )
}

/** Mientras se muestra la pantalla de permiso (crema), html/body deben ser crema también. */
function CamSurfaceFix() {
  useSurface('cream')
  return null
}

/* ───────── Ingredientes detectados ───────── */
let uid = 0
function Review({ photo, onRetake }: { photo: { url: string; blob: Blob }; onRetake: () => void }) {
  useSurface('cream')
  const go = useGo()
  const [items, setItems] = useState<Item[] | null>(null)
  const [name, setName] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let alive = true
    detectIngredients(photo.blob).then((list) => alive && setItems(list.map((n) => ({ id: ++uid, name: n }))))
    return () => { alive = false }
  }, [photo.blob])

  const live = items?.filter((i) => !i.leaving) ?? []
  const remove = (id: number) => {
    setItems((l) => l!.map((i) => (i.id === id ? { ...i, leaving: true } : i)))
    setTimeout(() => setItems((l) => l!.filter((i) => i.id !== id)), 320)
  }
  const rename = (id: number, v: string) => setItems((l) => l!.map((i) => (i.id === id ? { ...i, name: v } : i)))
  const add = (e: FormEvent) => {
    e.preventDefault()
    const v = name.trim()
    if (!v || !items) return
    setItems([...items, { id: ++uid, name: v }])
    setName('')
  }
  const confirm = () => {
    store.setFridge(live.map((i) => i.name.trim()).filter(Boolean))
    setSaved(true)
  }

  return (
    <main className="screen rev">
      <header className="imp__bar">
        <TextButton className="tbtn--plain" onClick={onRetake}>Otra foto</TextButton>
        <TextButton className="tbtn--plain" onClick={() => go('/home', { back: true })}>Cerrar</TextButton>
      </header>

      <section className="rev__head">
        <div className="rev__photo fade-in" style={d(0.1)}><img src={photo.url} alt="Tu foto de la nevera" /></div>
        <Reveal text={'Esto es lo\n*que vemos.*'} className="title" delay={0.1} />
        {DEMO_VISION && (
          <p className="rev__demo small fade-up" style={d(0.45)}>
            <b>Datos de demostración</b> · la detección real aún no está conectada. Esta lista no sale de tu foto.
          </p>
        )}
      </section>

      <section className="rev__list" aria-label="Ingredientes detectados">
        {items === null ? (
          <p className="rev__loading small" role="status">Mirando tu nevera…</p>
        ) : (
          <ul>
            {items.map((i, k) => (
              <li key={i.id} className={`ing ${i.leaving ? 'is-leaving' : ''}`} style={{ '--k': Math.min(k, 10) } as CSSProperties}>
                <div className="ing__in">
                  <input value={i.name} onChange={(e) => rename(i.id, e.target.value)} aria-label={`Ingrediente ${k + 1}`} enterKeyHint="done" autoCapitalize="sentences" />
                  <TextButton className="tbtn--plain ing__rm" onClick={() => remove(i.id)} aria-label={`Quitar ${i.name}`}>Quitar</TextButton>
                </div>
              </li>
            ))}
          </ul>
        )}
        <form className="rev__add" onSubmit={add}>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Añadir ingrediente" aria-label="Añadir ingrediente" enterKeyHint="done" autoCapitalize="sentences" />
          <TextButton type="submit" disabled={!name.trim()}>Añadir</TextButton>
        </form>
      </section>

      <footer className="rev__foot">
        {saved ? (
          <p className="rev__saved small" role="status">
            Ingredientes guardados en este dispositivo. La búsqueda de recetas llegará en la siguiente fase.
          </p>
        ) : null}
        <Button onClick={confirm} disabled={live.length === 0}>
          {live.length ? `Confirmar ${live.length} ingrediente${live.length === 1 ? '' : 's'}` : 'Añade algún ingrediente'}
        </Button>
      </footer>
    </main>
  )
}
