/**
 * Persistencia local DEMO. No hay backend: la sesión y las preferencias viven en
 * localStorage de este dispositivo. Sustituir por la API real cuando exista.
 */
const K = { session: 'yum.session', onboarded: 'yum.onboarded', prefs: 'yum.prefs', fridge: 'yum.fridge' }

export type Session = { email: string }
export type Prefs = {
  people: number
  diets: string[]
  allergies: string[]
  dislikes: string[]
  budget: string | null
}
export const defaultPrefs: Prefs = { people: 2, diets: [], allergies: [], dislikes: [], budget: null }

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key)
    return v ? (JSON.parse(v) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {
    /* modo privado: se ignora */
  }
}

export const store = {
  getSession: () => read<Session | null>(K.session, null),
  setSession: (s: Session | null) => (s ? write(K.session, s) : localStorage.removeItem(K.session)),
  isOnboarded: () => read<boolean>(K.onboarded, false),
  setOnboarded: (v: boolean) => write(K.onboarded, v),
  getPrefs: () => ({ ...defaultPrefs, ...read<Partial<Prefs>>(K.prefs, {}) }),
  setPrefs: (p: Prefs) => write(K.prefs, p),
  getFridge: () => read<string[]>(K.fridge, []),
  setFridge: (v: string[]) => write(K.fridge, v),
  reset: () => Object.values(K).forEach((k) => localStorage.removeItem(k)),
}
