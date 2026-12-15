import type { CSSProperties } from 'react'
import type { Art as ArtAsset } from '../assets'

type Props = {
  asset: ArtAsset
  alt?: string
  className?: string
  style?: CSSProperties
  reveal?: boolean
  delay?: number
  priority?: boolean
}

/** Ilustración original (PNG/WebP). Nunca se dibuja nada por código. */
export function Art({ asset, alt = '', className = '', style, reveal = true, delay = 0.25, priority }: Props) {
  return (
    <img
      src={asset.src}
      width={asset.w}
      height={asset.h}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      decoding={priority ? 'sync' : 'async'}
      loading={priority ? 'eager' : 'lazy'}
      draggable={false}
      className={`art ${reveal ? 'art-in' : ''} ${className}`}
      style={{ '--d': `${delay}s`, ...style } as CSSProperties}
    />
  )
}
