/**
 * Importación de recetas. DEMO: simula las fases del procesamiento con temporizadores.
 * Al conectar el servicio real, basta con emitir las mismas fases desde el backend
 * (onStage) y la pantalla mostrará el estado verdadero.
 */
export type ImportStage = 'reading' | 'ingredients' | 'finishing'
export type ImportedRecipe = { title: string; source: string }

export const DEMO_IMPORT = true

export const SUPPORTED_HOSTS = ['tiktok.com', 'instagram.com', 'youtube.com', 'youtu.be']

export function parseRecipeUrl(raw: string): { ok: true; url: URL } | { ok: false; reason: 'empty' | 'invalid' | 'unsupported' } {
  const text = raw.trim()
  if (!text) return { ok: false, reason: 'empty' }
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return { ok: false, reason: 'invalid' }
  }
  if (!url.hostname.includes('.')) return { ok: false, reason: 'invalid' }
  const host = url.hostname.replace(/^(www|m|vm|vt)\./, '')
  const supported = SUPPORTED_HOSTS.some((h) => host === h || host.endsWith('.' + h))
  return supported ? { ok: true, url } : { ok: false, reason: 'unsupported' }
}

export function importRecipe(
  url: string,
  onStage: (s: ImportStage) => void,
  signal: AbortSignal,
): Promise<ImportedRecipe> {
  const steps: [ImportStage, number][] = [['reading', 2200], ['ingredients', 2200], ['finishing', 1800]]
  return new Promise((resolve, reject) => {
    let i = 0
    let timer: ReturnType<typeof setTimeout>
    const abort = () => { clearTimeout(timer); reject(new DOMException('cancelado', 'AbortError')) }
    if (signal.aborted) return abort()
    signal.addEventListener('abort', abort, { once: true })
    const next = () => {
      if (i >= steps.length) return resolve({ title: 'Receta de demostración', source: url })
      const [stage, ms] = steps[i++]
      onStage(stage)
      timer = setTimeout(next, ms)
    }
    next()
  })
}
