import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Shell from './components/Shell'
import Website from './pages/Website'
import Booking from './pages/Booking'
import Intake from './pages/Intake'
import Portal from './pages/Portal'
import Dashboard from './pages/Dashboard'
import Analytics from './pages/Analytics'
import { useLF } from './store'

export default function App() {
  // Keep two open windows (for example the Client Portal and the Lawyer Dashboard) in sync during a demo.
  useEffect(() => {
    const h = (e) => { if (e.key === 'legalflow-v1') useLF.persist.rehydrate() }
    window.addEventListener('storage', h)
    return () => window.removeEventListener('storage', h)
  }, [])
  return (
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Website />} />
        <Route path="booking" element={<Booking />} />
        <Route path="intake" element={<Intake />} />
        <Route path="portal" element={<Portal />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
