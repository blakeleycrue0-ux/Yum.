import { art } from '../assets'

/** Logotipo oficial (imagen). Variante azul sobre crema, crema sobre azul. */
export function Logo({ tone = 'blue', width = 96, className = '' }: { tone?: 'blue' | 'cream'; width?: number; className?: string }) {
  const a = tone === 'blue' ? art.logoBlue : art.logoCream
  return (
    <img
      src={a.src}
      width={a.w}
      height={a.h}
      alt="Yum."
      className={`logo ${className}`}
      style={{ width, height: 'auto' }}
      draggable={false}
    />
  )
}
