import { useState, type FormEvent } from 'react'
import { Art } from '../components/Art'
import { Logo } from '../components/Logo'
import { Reveal } from '../components/Reveal'
import { Button, Field, TextButton } from '../components/ui'
import { art } from '../assets'
import { useSurface } from '../lib/theme'
import { useGo } from '../lib/nav'
import { store } from '../lib/store'
import { DEMO_AUTH, signIn } from '../services/auth'
import './login.css'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Login() {
  useSurface('cream')
  const go = useGo()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  const register = mode === 'register'

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!EMAIL.test(email.trim())) next.email = 'Revisa el correo: parece incompleto.'
    if (password.length < 6) next.password = 'Usa al menos 6 caracteres.'
    setErrors(next)
    if (next.email || next.password) return
    setBusy(true)
    try {
      await signIn(email, password)
      go(store.isOnboarded() ? '/home' : '/onboarding')
    } catch {
      setErrors({ form: 'No hemos podido entrar. Inténtalo de nuevo.' })
      setBusy(false)
    }
  }

  return (
    <main className="screen login">
      <header className="login__top fade-in" style={{ '--d': '0.05s' } as React.CSSProperties}>
        <Logo width={92} />
      </header>

      <section className="login__body">
        <Reveal text={'La buena comida\n*empieza aquí.*'} className="display" delay={0.12} />
        <p className="lede fade-up" style={{ '--d': '0.55s' } as React.CSSProperties}>
          Tus recetas favoritas, a tu manera.
        </p>

        <form className="login__form fade-up" style={{ '--d': '0.7s' } as React.CSSProperties} onSubmit={submit} noValidate>
          <Field
            label="Correo electrónico"
            type="email"
            name="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
          />
          <Field
            label="Contraseña"
            type="password"
            name="password"
            autoComplete={register ? 'new-password' : 'current-password'}
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          {errors.form && <p className="login__err" role="alert">{errors.form}</p>}

          <Button type="submit" loading={busy}>
            {register ? 'Crear mi cuenta' : 'Entrar'}
          </Button>

          <p className="login__switch">
            <span key={mode} className="login__switch-text">{register ? '¿Ya tienes cuenta?' : '¿Primera vez en Yum.?'}</span>{' '}
            <TextButton
              type="button"
              onClick={() => { setMode(register ? 'login' : 'register'); setErrors({}) }}
            >
              {register ? 'Entra' : 'Crea tu cuenta'}
            </TextButton>
          </p>
          <p className="small login__note">
            Apple y Google llegarán pronto.{DEMO_AUTH && ' · Modo demostración: tus datos no salen de este dispositivo.'}
          </p>
        </form>
      </section>

      <figure className="login__art" aria-hidden="true">
        <Art asset={art.botanicals} className="login__art-img" delay={0.9} priority />
      </figure>
    </main>
  )
}
