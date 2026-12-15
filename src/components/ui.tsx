import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'
import { useId } from 'react'

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'cream' | 'outline'
  loading?: boolean
  block?: boolean
}

export function Button({ variant = 'primary', loading, block = true, className = '', children, disabled, ...rest }: BtnProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`btn btn--${variant} ${block ? 'btn--block' : ''} ${loading ? 'is-loading' : ''} ${className}`}
    >
      <span className="btn__label">{children}</span>
      {loading && (
        <span className="dots" aria-hidden="true"><i /><i /><i /></span>
      )}
    </button>
  )
}

/** Acción textual discreta (navegación, acciones secundarias). */
export function TextButton({ className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...rest} className={`tbtn ${className}`} />
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: ReactNode; action?: ReactNode }

/** Campo editorial: etiqueta pequeña + línea inferior que se enciende en azul al enfocar. */
export function Field({ label, error, hint, action, id, className = '', ...rest }: FieldProps) {
  const auto = useId()
  const fid = id ?? auto
  const msg = `${fid}-msg`
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={fid} className="field__label">{label}</label>
      <div className="field__row">
        <input id={fid} className="field__input" aria-invalid={!!error} aria-describedby={error || hint ? msg : undefined} {...rest} />
        {action}
      </div>
      <span className="field__line" aria-hidden="true" />
      <p id={msg} className="field__msg" role={error ? 'alert' : undefined}>{error ?? hint}</p>
    </div>
  )
}

export function Chip({ on, children, onClick, removable }: { on?: boolean; children: ReactNode; onClick?: () => void; removable?: boolean }) {
  return (
    <button type="button" className={`chip ${on ? 'is-on' : ''}`} aria-pressed={removable ? undefined : !!on} onClick={onClick}>
      {children}
      {removable && <span className="chip__x" aria-label="Quitar">×</span>}
    </button>
  )
}
