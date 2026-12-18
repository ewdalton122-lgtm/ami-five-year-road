import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useStore, useUI } from '../store'
import { DOCK, LENSES, NOTES, PRESENT_TRACKS } from '../content/site'

let chan: BroadcastChannel | null = null
try { chan = new BroadcastChannel('ami-five-year-road') } catch { /* unsupported */ }

export function togglePresent(force?: boolean) {
  const ui = useUI.getState()
  const on = force ?? !ui.presenting
  ui.setPresenting(on)
  document.body.classList.toggle('present', on)
  if (on) { if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {}) }
  else if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
}

/** dock order honoring the lens, expanded so "Mile markers" walks 1..8 */
function flatOrder(lens: string | null) {
  const L = LENSES.find((l) => l.id === lens)
  const ids = L ? L.order : DOCK.map((d) => d.id)
  const out: string[] = []
  for (const id of ids) { if (id === 'mile') for (let n = 1; n <= 8; n++) out.push('/mile/' + n); else out.push(DOCK.find((d) => d.id === id)!.route) }
  return out
}

export function KeyNav() {
  const nav = useNavigate()
  const loc = useLocation()
  const presenting = useUI((s) => s.presenting)
  const lens = useStore((s) => s.lens)
  const [track, setTrack] = useState(PRESENT_TRACKS[0].id)
  const routes = presenting ? PRESENT_TRACKS.find((t) => t.id === track)!.routes : flatOrder(lens)
  const idx = Math.max(0, routes.indexOf(loc.pathname))
  const ref = useRef({ routes, idx })
  ref.current = { routes, idx }

  useEffect(() => { chan?.postMessage({ type: 'route', route: loc.pathname, track }) }, [loc.pathname, track])
  useEffect(() => {
    if (!chan) return
    const on = (e: MessageEvent) => { if (e.data?.type === 'go') nav(e.data.route) }
    chan.addEventListener('message', on)
    return () => chan?.removeEventListener('message', on)
  }, [nav])
  useEffect(() => {
    if (new URLSearchParams(location.search).has('present')) setTimeout(() => togglePresent(true), 400)
  }, [])
  useEffect(() => {
    const step = (d: number) => {
      const { routes, idx } = ref.current
      const cur = routes.indexOf(location.hash.replace(/^#/, '').split('?')[0] || '/')
      const i = cur < 0 ? (d > 0 ? 0 : routes.length - 1) : Math.max(0, Math.min(routes.length - 1, idx + d))
      nav(routes[i])
    }
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t?.closest('input, textarea, select, [contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (document.querySelector('.modal-back')) return
      if (t?.closest('[data-keys]')) return // a tool is using arrows
      if (e.key === 'ArrowRight' || (presenting && e.key === ' ')) { e.preventDefault(); step(1) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
      else if (e.key === 'p' || e.key === 'P') togglePresent()
      else if (e.key === 'Escape' && useUI.getState().presenting) togglePresent(false)
      else if (e.key === 's' || e.key === 'S') window.open(location.pathname + location.search + '#/console', 'ami-console', 'width=520,height=720')
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [nav, presenting])

  if (!presenting) return null
  return (
    <div className="present-bar" role="toolbar" aria-label="Present mode">
      <select aria-label="Track" value={track} onChange={(e) => { setTrack(e.target.value); nav(PRESENT_TRACKS.find((t) => t.id === e.target.value)!.routes[0]) }}>
        {PRESENT_TRACKS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
      </select>
      <button className="btn small" aria-label="Previous" onClick={() => nav(routes[Math.max(0, idx - 1)])}>←</button>
      <span className="count">{idx + 1} / {routes.length}</span>
      <button className="btn small" aria-label="Next" onClick={() => nav(routes[Math.min(routes.length - 1, idx + 1)])}>→</button>
      <button className="btn small ghost" onClick={() => window.open(location.pathname + location.search + '#/console', 'ami-console', 'width=520,height=720')}>Notes <span className="kbd">S</span></button>
      <button className="btn small ghost" onClick={() => togglePresent(false)}>Exit <span className="kbd">Esc</span></button>
    </div>
  )
}

/** Second-window presenter console: notes, timer, up next, remote control. */
export function PresenterConsole() {
  const [route, setRoute] = useState('/')
  const [track, setTrack] = useState(PRESENT_TRACKS[0].id)
  const [t0] = useState(Date.now())
  const [, tick] = useState(0)
  useEffect(() => { const id = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(id) }, [])
  useEffect(() => {
    if (!chan) return
    const on = (e: MessageEvent) => { if (e.data?.type === 'route') { setRoute(e.data.route); setTrack(e.data.track) } }
    chan.addEventListener('message', on)
    return () => chan?.removeEventListener('message', on)
  }, [])
  const routes = PRESENT_TRACKS.find((t) => t.id === track)!.routes
  const i = routes.indexOf(route)
  const next = routes[i + 1]
  const s = Math.floor((Date.now() - t0) / 1000)
  const go = (r?: string) => r && chan?.postMessage({ type: 'go', route: r })
  return (
    <div style={{ padding: 20, height: '100%', overflow: 'auto', background: '#121416' }}>
      <div className="eyebrow">Presenter console · {PRESENT_TRACKS.find((t) => t.id === track)!.label}</div>
      <div style={{ fontFamily: 'var(--fc)', fontSize: 48, fontWeight: 800, color: 'var(--y)' }}>{String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}</div>
      <h2 style={{ fontFamily: 'var(--fc)', textTransform: 'uppercase', margin: '4px 0' }}>Now: {route}</h2>
      <ul style={{ fontSize: 18, lineHeight: 1.5 }}>{(NOTES[route] || ['No notes for this view.']).map((n) => <li key={n}>{n}</li>)}</ul>
      <div style={{ display: 'flex', gap: 8, margin: '14px 0' }}>
        <button className="btn" onClick={() => go(routes[Math.max(0, i - 1)])}>← Back</button>
        <button className="btn y" onClick={() => go(next)}>Next →</button>
      </div>
      <p className="muted">Up next: {next || 'end of track'}</p>
      {next && <ul className="muted">{(NOTES[next] || []).map((n) => <li key={n}>{n}</li>)}</ul>}
    </div>
  )
}
