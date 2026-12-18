import { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Shell from './components/Shell'
import { Guard } from './components/Auth'
import Login from './pages/Login'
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
      <Route path="login" element={<Login />} />
      <Route element={<Shell />}>
        <Route index element={<Website />} />
        <Route path="booking" element={<Booking />} />
        <Route path="intake" element={<Intake />} />
        <Route path="portal" element={<Guard group="Client"><Portal /></Guard>} />
        <Route path="dashboard" element={<Guard group="Team"><Dashboard /></Guard>} />
        <Route path="analytics" element={<Guard group="Team"><Analytics /></Guard>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
