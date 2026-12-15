import { lazy, Suspense, type ReactElement } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { store } from './lib/store'

import Login from './screens/Login'
import Onboarding from './screens/Onboarding'
import Home from './screens/Home'
const Import = lazy(() => import('./screens/Import'))
const Scan = lazy(() => import('./screens/Scan'))

/** Rutas protegidas (sesión DEMO local). */
function Private({ children }: { children: ReactElement }) {
  return store.getSession() ? children : <Navigate to="/login" replace />
}

function Entry() {
  if (!store.getSession()) return <Navigate to="/login" replace />
  return <Navigate to={store.isOnboarded() ? '/home' : '/onboarding'} replace />
}

export default function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<Entry />} />
        <Route path="/login" element={<Login />} />
        <Route path="/onboarding" element={<Private><Onboarding /></Private>} />
        <Route path="/home" element={<Private><Home /></Private>} />
        <Route path="/import" element={<Private><Import /></Private>} />
        <Route path="/scan" element={<Private><Scan /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
