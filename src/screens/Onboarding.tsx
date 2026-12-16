import { useState, type CSSProperties, type FormEvent } from 'react'
import { Art } from '../components/Art'
import { Logo } from '../components/Logo'
import { Reveal } from '../components/Reveal'
import { Button, Chip, TextButton } from '../components/ui'
import { art } from '../assets'
import { useSurface } from '../lib/theme'
import { transition, useGo } from '../lib/nav'
import { defaultPrefs, store, type Prefs } from '../lib/store'
import './onboarding.css'

const STEPS = 5
const TONES: ('blue' | 'cream')[] = ['blue', 'cream', 'blue', 'cream', 'cream']
const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

export default function Onboarding() {
  const go = useGo()
  const [step, setStep] = useState(0)
  const [prefs, setPrefs] = useState<Prefs>({ ...defaultPrefs, ...store.getPrefs() })
  const tone = TONES[step]
  useSurface(tone)

  const finish = (save: boolean) => {
    if (save) store.setPrefs(prefs)
    store.setOnboarded(true)
    go('/home')
  }
  const to = (n: number) => transition(() => setStep(n), n > step ? 'forward' : 'back')
  const next = () => (step < STEPS - 1 ? to(step + 1) : finish(true))

  return (
    <main className={`screen ob ob--${step}`} data-tone={tone}>
      <header className="ob__top">
        {step === 0 ? (
          <Logo tone="cream" width={104} className="ob__logo" />
        ) : (
          <>
            <div className="ob__bar">
              <TextButton className="tbtn--plain ob__back" onClick={() => to(step - 1)} aria-label="Paso anterior">Atrás</TextButton>
              {step < STEPS - 1 && <TextButton className="tbtn--plain" onClick={() => finish(false)}>Saltar</TextButton>}
            </div>
            <div className="ob__progress" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS} aria-valuenow={step + 1} aria-label="Progreso">
              {Array.from({ length: STEPS }, (_, i) => <i key={i} className={i <= step ? 'is-done' : ''} />)}
            </div>
          </>
        )}
      </header>

      <div className="ob__stage" key={step}>
        {step === 0 && <Welcome onNext={next} />}
        {step === 1 && <ImportStep onNext={next} />}
        {step === 2 && <CustomizeStep onNext={next} />}
        {step === 3 && <FridgeStep onNext={next} />}
        {step === 4 && <PrefsStep prefs={prefs} setPrefs={setPrefs} onNext={next} onSkip={() => finish(false)} />}
      </div>
    </main>
  )
}

/* 1 · Bienvenida — azul, logotipo crema, la cena aprobada */
function Welcome({ onNext }: { onNext: () => void }) {
  return (
    <>
      <div className="ob__welcome">
        <Reveal text={'Good food.\n*Your way.*'} className="display display--xl" delay={0.2} />
        <div className="fade-up" style={d(0.75)}>
          <Button variant="cream" onClick={onNext}>Empezar</Button>
        </div>
      </div>
      <figure className="ob__dinner" aria-hidden="true">
        <Art asset={art.dinner} delay={0.5} priority />
      </figure>
    </>
  )
}

/* 2 · Importa — crema */
function ImportStep({ onNext }: { onNext: () => void }) {
  return (
    <>
      <div className="ob__copy">
        <p className="eyebrow fade-up" style={d(0.3)}>Importa</p>
        <Reveal text={'De tu pantalla\na *tu plato.*'} className="title" delay={0.32} />
        <p className="lede fade-up" style={d(0.7)}>Guarda tus vídeos de cocina favoritos y conviértelos en recetas listas para cocinar.</p>
        <p className="ob__sources fade-up serif" style={d(0.85)}>TikTok <i>/</i> Instagram <i>/</i> YouTube</p>
      </div>
      <div className="ob__art ob__art--import" aria-hidden="true">
        <div className="pc pc--skillet"><Art asset={art.skillet} delay={0.5} /></div>
        <div className="pc pc--cheese"><Art asset={art.cheese} delay={0.65} /></div>
        <div className="pc pc--tomato"><Art asset={art.tomato} delay={0.75} /></div>
        <div className="pc pc--garlic"><Art asset={art.garlic} delay={0.85} /></div>
        <div className="pc pc--knife"><Art asset={art.knife} delay={0.95} /></div>
      </div>
      <Button className="fade-up" style={d(0.9)} onClick={onNext}>Siguiente</Button>
    </>
  )
}

/* 3 · Personaliza — azul */
const SPECS: [string, string][] = [
  ['Ingredientes', 'cambia lo que quieras'],
  ['Raciones', 'de 1 a 12 personas'],
  ['Gustos', 'sin lo que no te gusta'],
  ['Presupuesto', 'ajusta el precio final'],
]
function CustomizeStep({ onNext }: { onNext: () => void }) {
  return (
    <>
      <div className="ob__copy">
        <p className="eyebrow fade-up" style={d(0.3)}>Personaliza</p>
        <Reveal text={'Tu receta.\n*Tus reglas.*'} className="title" delay={0.32} />
        <ul className="ob__specs">
          {SPECS.map(([k, v], i) => (
            <li key={k} className="fade-up" style={d(0.65 + i * 0.09)}>
              <span className="serif">{k}</span>
              <span className="small">{v}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="ob__art ob__art--custom" aria-hidden="true">
        <Art asset={art.tomatoInv} className="a-tomato" delay={0.6} />
        <Art asset={art.garlicInv} className="a-garlic" delay={0.8} />
      </div>
      <Button variant="cream" className="fade-up" style={d(1)} onClick={onNext}>Siguiente</Button>
    </>
  )
}

/* 4 · Tu nevera — crema */
function FridgeStep({ onNext }: { onNext: () => void }) {
  return (
    <>
      <div className="ob__copy">
        <p className="eyebrow fade-up" style={d(0.3)}>Tu nevera</p>
        <Reveal text={'Cocina con\n*lo que tienes.*'} className="title" delay={0.32} />
        <p className="lede fade-up" style={d(0.7)}>Haz una foto a tu nevera y descubre qué puedes preparar hoy.</p>
      </div>
      <div className="ob__art ob__art--fridge" aria-hidden="true">
        <Art asset={art.fridge} className="a-fridge" delay={0.55} />
      </div>
      <Button className="fade-up" style={d(0.9)} onClick={onNext}>Siguiente</Button>
    </>
  )
}

/* 5 · Personalización inicial — todo opcional */
const DIETS = ['Vegetariana', 'Vegana', 'Pescetariana', 'Sin gluten', 'Sin lactosa', 'Baja en carbohidratos']
const ALLERGIES = ['Gluten', 'Lactosa', 'Frutos secos', 'Cacahuete', 'Marisco', 'Huevo', 'Soja', 'Pescado']
const BUDGETS = ['Sin límite', 'Hasta 3 €', 'Hasta 6 €', 'Hasta 10 €']

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

function PrefsStep({ prefs, setPrefs, onNext, onSkip }: { prefs: Prefs; setPrefs: (p: Prefs) => void; onNext: () => void; onSkip: () => void }) {
  const [dislike, setDislike] = useState('')
  const addDislike = (e: FormEvent) => {
    e.preventDefault()
    const v = dislike.trim()
    if (v && !prefs.dislikes.some((x) => x.toLowerCase() === v.toLowerCase())) setPrefs({ ...prefs, dislikes: [...prefs.dislikes, v] })
    setDislike('')
  }
  return (
    <>
      <div className="ob__copy">
        <p className="eyebrow fade-up" style={d(0.3)}>Opcional</p>
        <Reveal text={'Cuéntanos\ncómo *comes.*'} className="title" delay={0.32} />
        <p className="lede fade-up" style={d(0.7)}>Todo es opcional y puedes cambiarlo cuando quieras.</p>
      </div>

      <div className="prefs fade-up" style={d(0.8)}>
        <section className="prefs__sec">
          <h2 className="prefs__h">Cuántos sois</h2>
          <div className="stepper">
            <button type="button" aria-label="Una persona menos" disabled={prefs.people <= 1} onClick={() => setPrefs({ ...prefs, people: prefs.people - 1 })}>−</button>
            <output className="serif" aria-live="polite">{prefs.people}</output>
            <button type="button" aria-label="Una persona más" disabled={prefs.people >= 12} onClick={() => setPrefs({ ...prefs, people: prefs.people + 1 })}>+</button>
            <span className="small">{prefs.people === 1 ? 'persona' : 'personas'}</span>
          </div>
        </section>

        <section className="prefs__sec">
          <h2 className="prefs__h">Cómo comes</h2>
          <div className="chips">
            {DIETS.map((x) => <Chip key={x} on={prefs.diets.includes(x)} onClick={() => setPrefs({ ...prefs, diets: toggle(prefs.diets, x) })}>{x}</Chip>)}
          </div>
        </section>

        <section className="prefs__sec">
          <h2 className="prefs__h">Alergias o restricciones</h2>
          <div className="chips">
            {ALLERGIES.map((x) => <Chip key={x} on={prefs.allergies.includes(x)} onClick={() => setPrefs({ ...prefs, allergies: toggle(prefs.allergies, x) })}>{x}</Chip>)}
          </div>
        </section>

        <section className="prefs__sec">
          <h2 className="prefs__h">Lo que no te gusta</h2>
          <form className="adder" onSubmit={addDislike}>
            <input value={dislike} onChange={(e) => setDislike(e.target.value)} placeholder="Cilantro, anchoas…" aria-label="Alimento que no te gusta" autoCapitalize="sentences" enterKeyHint="done" />
            <TextButton type="submit" disabled={!dislike.trim()}>Añadir</TextButton>
          </form>
          {prefs.dislikes.length > 0 && (
            <div className="chips">
              {prefs.dislikes.map((x) => <Chip key={x} on removable onClick={() => setPrefs({ ...prefs, dislikes: prefs.dislikes.filter((y) => y !== x) })}>{x}</Chip>)}
            </div>
          )}
        </section>

        <section className="prefs__sec">
          <h2 className="prefs__h">Presupuesto por ración</h2>
          <div className="chips">
            {BUDGETS.map((x) => <Chip key={x} on={prefs.budget === x} onClick={() => setPrefs({ ...prefs, budget: prefs.budget === x ? null : x })}>{x}</Chip>)}
          </div>
        </section>
      </div>

      <div className="ob__foot">
        <Button onClick={onNext}>Terminar</Button>
        <TextButton className="tbtn--plain" onClick={onSkip}>Omitir por ahora</TextButton>
      </div>
    </>
  )
}
