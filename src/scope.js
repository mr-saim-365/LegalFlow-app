import { useMemo } from 'react'
import { useLF } from './store'
import { useViewer } from './auth'

/*
  Data isolation for the lawyer views. The firm administrator (and the demo with login off) sees every record.
  An attorney sees the matters they lead or support, their own consultations, the enquiries (leads) linked to
  those, and the client notices and alerts for them. Unassigned new enquiries go to the administrator.
  Store actions (including conflict checks) still run against the full data.
*/
const param = (link, k) => new RegExp(`${k}=([\\w-]+)`).exec(link || '')?.[1]
export function scopeLF(s, me) {
  const matters = s.matters.filter((m) => m.leadAttorney === me || (m.supporting || []).includes(me))
  const consults = s.consults.filter((c) => c.attorneyId === me)
  const mIds = new Set(matters.map((m) => m.id))
  const cIds = new Set(consults.map((c) => c.id))
  const lIds = new Set([...matters.map((m) => m.leadId), ...consults.map((c) => c.leadId)])
  return {
    ...s,
    matters,
    consults,
    leads: s.leads.filter((l) => lIds.has(l.id)),
    notifications: s.notifications.filter((n) => mIds.has(n.matterId) || cIds.has(n.consultId) || (!n.matterId && lIds.has(n.leadId))),
    alerts: s.alerts.filter((n) => { const m = param(n.link, 'matter'), l = param(n.link, 'lead'), c = param(n.link, 'consult'); return m ? mIds.has(m) : l ? lIds.has(l) : c ? cIds.has(c) : false }),
  }
}
export function useScopedLF() {
  const s = useLF()
  const { all, me } = useViewer()
  return useMemo(() => (all ? s : scopeLF(s, me)), [s, all, me])
}
