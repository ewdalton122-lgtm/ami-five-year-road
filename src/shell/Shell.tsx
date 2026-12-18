import { useState, type ReactNode } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useStore, useUI } from '../store'
import { DOCK, LENSES, METER, META, CRACK_PTS } from '../content/site'
import { Icon } from '../ui/icons'
import { Modal } from '../ui/Modal'
import { useCondition } from './progress'
import { sfx } from '../ui/sound'
import { togglePresent } from './Present'

export const asset = (p: string) => `./${p.replace(/^\//, '')}`

function Ring({ p, size = 30, stroke = 4 }: { p: number; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--y)" strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={c * (1 - p / 100)} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset .8s cubic-bezier(.2,.9,.3,1)' }} />
    </svg>
  )
}

export function LensPicker({ onPick }: { onPick?: () => void }) {
  const lens = useStore((s) => s.lens)
  const setLens = useStore((s) => s.setLens)
  const toast = useUI((s) => s.toast)
  return (
    <div className="lens-grid">
      {LENSES.map((l) => (
        <button key={l.id} type="button" className={`lens-card ${lens === l.id ? 'on' : ''}`} onClick={() => { setLens(l.id); sfx.click(); toast(`Lens: ${l.label}`); onPick?.() }}>
          <b>{l.label}</b><span>{l.blurb}</span>
        </button>
      ))}
    </div>
  )
}

function MeterModal({ onClose }: { onClose: () => void }) {
  const done = useStore((s) => s.done)
  const sealed = useStore((s) => s.sealed)
  const reset = useStore((s) => s.resetAll)
  const nav = useNavigate()
  const cond = useCondition()
  const nSealed = Object.keys(sealed).length
  return (
    <Modal title={cond >= 100 ? 'Condition 100 · Specified' : 'Road condition index'} onClose={onClose} narrow>
      <p className="muted" style={{ marginTop: 0 }}>Every hands-on moment raises the condition of the road. Reach 100 to get it specified.</p>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 6 }}>
        {METER.map((m) => (
          <li key={m.id}>
            <button className="btn small ghost" style={{ width: '100%', justifyContent: 'space-between', borderColor: done[m.id] ? 'rgba(46,158,91,.5)' : undefined }} onClick={() => { onClose(); nav(m.route) }}>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}><span style={{ color: done[m.id] ? '#7BE0A4' : 'var(--ink-dim)' }}><Icon n={done[m.id] ? 'check' : 'spark'} s={16} /></span>{m.label}</span>
              <span className="mono">+{m.pts}</span>
            </button>
          </li>
        ))}
        <li><button className="btn small ghost" style={{ width: '100%', justifyContent: 'space-between' }} onClick={() => { onClose(); nav('/road') }}><span>Cracks sealed on the road: {nSealed} of 9</span><span className="mono">+{CRACK_PTS} each</span></button></li>
      </ul>
      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
        <button className="btn small" onClick={() => { onClose(); nav('/certificate') }}><Icon n="cert" s={16} /> See the certificate</button>
        <button className="btn small ghost" onClick={() => { if (confirm('Reset all progress on this device?')) { reset(); onClose(); nav('/') } }}><Icon n="reset" s={16} /> Reset progress</button>
      </div>
    </Modal>
  )
}

export function Topbar() {
  const [lensOpen, setLensOpen] = useState(false)
  const [meterOpen, setMeterOpen] = useState(false)
  const lens = useStore((s) => s.lens)
  const sound = useStore((s) => s.sound)
  const setSound = useStore((s) => s.setSound)
  const cond = useCondition()
  const L = LENSES.find((l) => l.id === lens)
  return (
    <header className="topbar">
      <NavLink to="/" className="lockup" aria-label="Asphalt Materials, Inc. and Salesforce: home">
        <img className="ami" src={asset('brand/ami-logo-white.png')} alt="Asphalt Materials, Inc." />
        <span className="x">×</span>
        <img className="sf" src={asset('brand/salesforce-logo.png')} alt="Salesforce" />
      </NavLink>
      <div className="title">The <b>Five-Year</b> Road</div>
      <div className="top-right">
        <button className="tb-btn" onClick={() => setLensOpen(true)} aria-label="Choose your lens"><Icon n="eye" s={18} /><span className="lbl">{L ? L.label : 'Choose a lens'}</span></button>
        <button className="tb-btn meter" onClick={() => setMeterOpen(true)} aria-label={`Road condition index ${cond} of 100`}><Ring p={cond} /><span className="lbl">Condition</span><b>{cond}</b></button>
        <button className="tb-btn" aria-pressed={sound} onClick={() => { sfx.unlock(); setSound(!sound); setTimeout(() => sfx.tick(), 50) }} aria-label="Sound"><Icon n={sound ? 'sound' : 'mute'} s={18} /><span className="lbl">Sound</span></button>
        <button className="tb-btn" onClick={() => togglePresent()} aria-label="Present mode (P)"><Icon n="present" s={18} /><span className="lbl">Present</span></button>
      </div>
      {lensOpen && <Modal title="I'm looking at this as…" onClose={() => setLensOpen(false)}><LensPicker onPick={() => setLensOpen(false)} /></Modal>}
      {meterOpen && <MeterModal onClose={() => setMeterOpen(false)} />}
    </header>
  )
}

export function Dock() {
  const lens = useStore((s) => s.lens)
  const done = useStore((s) => s.done)
  const loc = useLocation()
  const L = LENSES.find((l) => l.id === lens)
  const order = L ? L.order : DOCK.map((d) => d.id)
  const hi = new Set(L ? L.order.slice(1, 3) : [])
  const items = order.map((id) => DOCK.find((d) => d.id === id)!).filter(Boolean)
  const isActive = (d: (typeof DOCK)[number]) => d.route === '/' ? loc.pathname === '/' : loc.pathname.startsWith(d.route.replace(/\/1$/, ''))
  const allMiles = [1, 2, 3, 4, 5, 6, 7, 8].every((n) => done['mm' + n])
  return (
    <nav className="dock" aria-label="Sections">
      {items.map((d) => (
        <NavLink key={d.id} to={d.route} className={`${isActive(d) ? 'active' : ''} ${hi.has(d.id) ? 'hi' : ''}`} onClick={() => sfx.click()}>
          {(d.id === 'mile' && allMiles) || (d.id !== 'mile' && done[d.id]) ? <span className="done-dot" /> : null}
          <Icon n={d.icon} />
          <span>{d.label}</span>
        </NavLink>
      ))}
      <div className="dock-foot">← → keys</div>
    </nav>
  )
}

export function Toasts() {
  const toasts = useUI((s) => s.toasts)
  return <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast"><i>◆</i>{t.text}</div>)}</div>
}

export function FootPill() { return <div className="foot-pill">{META.prepared}</div> }

export function Frame({ children }: { children: ReactNode }) {
  return <div className="app"><Topbar /><Dock /><main className="stage" id="stage">{children}</main><Toasts /><FootPill /><canvas id="fx" /></div>
}
