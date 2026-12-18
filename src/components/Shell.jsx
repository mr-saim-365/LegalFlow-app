import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Landmark, CalendarClock, ClipboardList, FolderLock, LayoutDashboard, BarChart3, Bell, RotateCcw, FlaskConical } from 'lucide-react'
import clsx from 'clsx'
import { Logo, Toasts, Modal } from './ui'
import { AccountMenu, ScopeNote } from './Auth'
import { useAuth, canSee, navVisible, isAdmin, LOGIN_REQUIRED } from '../auth'
import { useLF } from '../store'
import { ago } from '../lib/format'
import { useScopedLF } from '../scope'

export const VIEWS = [
  { to: '/', label: 'Public Website', short: 'Website', icon: Landmark, group: 'Public' },
  { to: '/booking', label: 'Consultation Booking', short: 'Booking', icon: CalendarClock, group: 'Public' },
  { to: '/intake', label: 'Client Intake', short: 'Intake', icon: ClipboardList, group: 'Public' },
  { to: '/portal', label: 'Client Portal', short: 'Portal', icon: FolderLock, group: 'Client' },
  { to: '/dashboard', label: 'Lawyer Dashboard', short: 'Dashboard', icon: LayoutDashboard, group: 'Team' },
  { to: '/analytics', label: 'Analytics', short: 'Analytics', icon: BarChart3, group: 'Team' },
]
const GROUP_LABEL = { Public: 'Public', Client: 'Client', Team: 'Firm team' }

export default function Shell() {
  const tick = useLF((s) => s.tick)
  const loc = useLocation()
  useEffect(() => { tick(); const t = setInterval(tick, 30000); return () => clearInterval(t) }, [tick])
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0) }, [loc.pathname, loc.hash])
  const wide = loc.pathname === '/'
  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] btn btn-primary">Skip to content</a>
      <TopBar />
      <main id="main" className={clsx('flex-1 w-full', !wide && 'mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-6')}><ScopeNote /><Outlet /></main>
      <footer className="border-t border-line bg-paper">
        <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row gap-1 justify-between text-xs text-slate">
          <p><span className="font-semibold text-ink">Concept Demonstration: Sample Data Only.</span> The firm, attorneys, clients and matters are fictional. Nothing here is legal advice or a statement about case results.</p>
          <p>LegalFlow™ by Pen Technologies</p>
        </div>
      </footer>
      <Toasts />
    </div>
  )
}

function TopBar() {
  const s = useScopedLF()
  const user = useAuth((a) => a.user)
  const team = canSee('Team', user)
  const nav = useNavigate()
  const [bell, setBell] = useState(false)
  const [reset, setReset] = useState(false)
  const ref = useRef(null)
  useEffect(() => { const h = (e) => !ref.current?.contains(e.target) && setBell(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h) }, [])
  const unread = s.alerts.filter((n) => !n.read).length
  return (
    <header className="sticky top-0 z-50 bg-bar text-white shadow-[0_1px_0_rgb(255_255_255/0.06)]">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center gap-3">
          <Logo light />
          <span className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-rose/50 bg-rose/10 px-2.5 h-7 text-xs font-semibold text-wine-light"><FlaskConical className="h-3.5 w-3.5" />Concept Demonstration: Sample Data Only</span>
          <div className="ml-auto flex items-center gap-1">
            {team && <div className="relative" ref={ref}>
              <button onClick={() => setBell(!bell)} className="relative grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10" aria-label={`Firm notifications, ${unread} unread`} aria-expanded={bell}>
                <Bell className="h-5 w-5" />{unread > 0 && <span className="num absolute right-0.5 top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose px-1 text-[10px] font-bold text-ink">{unread}</span>}
              </button>
              {bell && (
                <div className="fixed inset-x-3 top-[60px] sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-[380px] rounded-xl border border-line bg-paper text-ink shadow-float z-50">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-line"><p className="font-semibold">Firm notifications</p><button onClick={() => s.markRead('all')} className="text-sm text-slate hover:text-ink">Mark all read</button></div>
                  <ul className="max-h-96 overflow-y-auto">
                    {s.alerts.length === 0 && <li className="px-4 py-6 text-center text-slate">No notifications.</li>}
                    {s.alerts.slice(0, 20).map((n) => <li key={n.id}><button onClick={() => { s.markRead(n.id); setBell(false); n.link && nav(n.link) }} className={clsx('w-full text-left px-4 py-3 hover:bg-mist flex gap-3', !n.read && 'bg-wine-light/40')}><span className={clsx('mt-1.5 h-2 w-2 rounded-full shrink-0', n.read ? 'bg-transparent' : 'bg-wine')} /><span><span className="block text-[15px] leading-snug">{n.text}</span><span className="text-xs text-slate">{ago(n.at)}</span></span></button></li>)}
                  </ul>
                </div>
              )}
            </div>}
            {(!LOGIN_REQUIRED || isAdmin(user)) && <button onClick={() => setReset(true)} className="inline-flex items-center gap-1.5 rounded-lg px-2.5 h-9 text-sm font-semibold hover:bg-white/10" title="Restore the clean sample data"><RotateCcw className="h-4 w-4" /><span className="hidden sm:inline">Reset demo</span></button>}
            <AccountMenu />
          </div>
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar -mx-1 pb-2" aria-label="Switch view">
          {['Public', 'Client', 'Team'].filter((g) => VIEWS.some((v) => v.group === g && navVisible(v, user))).map((g, gi) => (
            <div key={g} className="flex items-center gap-1 shrink-0">
              {gi > 0 && <span className="mx-1.5 h-6 w-px bg-white/15" aria-hidden />}
              <span className="px-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/45">{GROUP_LABEL[g]}</span>
              {VIEWS.filter((v) => v.group === g && navVisible(v, user)).map(({ to, label, short, icon: I }) => (
                <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => clsx('flex items-center gap-1.5 rounded-lg px-3 h-9 text-sm font-medium whitespace-nowrap transition-colors', isActive ? 'bg-page text-ink' : 'text-white/75 hover:text-white hover:bg-white/10')}>
                  <I className="h-4 w-4" /><span className="hidden lg:inline">{label}</span><span className="lg:hidden">{short}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <p className="md:hidden -mt-1 pb-2 text-[11px] text-wine-light">Concept Demonstration: Sample Data Only</p>
      </div>
      <Modal open={reset} onClose={() => setReset(false)} title="Reset the demo?">
        <p className="text-[15px]">This restores the clean sample dataset: enquiries, consultations, matters, documents and messages. Anything added during testing is removed.</p>
        <div className="mt-5 flex gap-2"><button className="btn btn-outline flex-1" onClick={() => setReset(false)}>Cancel</button><button className="btn btn-primary flex-1" onClick={() => { s.resetDemo(); setReset(false); nav('/') }}>Reset demo data</button></div>
      </Modal>
    </header>
  )
}
