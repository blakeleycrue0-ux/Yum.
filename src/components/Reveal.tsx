import { Fragment, type CSSProperties, type ElementType, type ReactNode } from 'react'

type Props = {
  text: string // "Primera línea\n*cursiva*" — * marca cursiva, \n salto de línea
  as?: ElementType
  className?: string
  delay?: number // segundos antes de empezar
}

/** Titular que aparece palabra a palabra desde una máscara. Accesible: el texto sigue siendo texto. */
export function Reveal({ text, as: Tag = 'h1', className = '', delay = 0.05 }: Props) {
  let n = 0
  let italic = false
  const plain = text.replace(/\*/g, '').replace(/\n/g, ' ')

  const lines = text.split('\n').map((line, li) => {
    const nodes: ReactNode[] = []
    line.split('*').forEach((chunk, ci) => {
      if (ci > 0) italic = !italic
      chunk.split(' ').filter(Boolean).forEach((word, wi) => {
        nodes.push(
          <Fragment key={`${ci}-${wi}`}>
            {nodes.length > 0 && ' '}
            <span className="w">
              <span className="wi" style={{ '--i': n++ } as CSSProperties}>
                {italic ? <em>{word}</em> : word}
              </span>
            </span>
          </Fragment>,
        )
      })
    })
    return (
      <span key={li} aria-hidden="true" style={{ display: 'block' }}>
        {nodes}
      </span>
    )
  })

  return (
    <Tag className={`reveal ${className}`} style={{ '--t0': `${delay}s` } as CSSProperties} aria-label={plain}>
      {lines}
    </Tag>
  )
}
