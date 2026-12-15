import { store, type Session } from '../lib/store'

/**
 * DEMO: no existe backend de autenticación. Acepta cualquier correo/contraseña válidos
 * y guarda la sesión en este dispositivo. Sustituir por el proveedor real (email, Apple, Google).
 */
export const DEMO_AUTH = true

export async function signIn(email: string, _password: string): Promise<Session> {
  await new Promise((r) => setTimeout(r, 650))
  const session = { email: email.trim().toLowerCase() }
  store.setSession(session)
  return session
}

export function signOut() {
  store.setSession(null)
}
