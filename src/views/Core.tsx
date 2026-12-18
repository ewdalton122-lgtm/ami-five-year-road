import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LAYERS } from '../content/core'
import { useUI } from '../store'
import { complete } from '../shell/progress'
import { sfx, buzz } from '../ui/sound'
import { sparks, burst, REDUCED } from '../lib/fx'
import { Icon } from '../ui/icons'
import '../styles/core.css'

type Phase = 'idle' | 'drilling' | 'ready' | 'pulled'
const TOTAL = LAYERS.reduce((a, l) => a + l.h, 0)

export default function Core() {
  const nav = useNavigate()
  const gated = useUI((s) => s.gated)
  const [phase, setPhase] = useState<Phase>('idle')
  const [spot, setSpot] = useState(50)
  const [depth, setDepth] = useState(0)
  const [lift, setLift] = useState(0)
  const [sel, setSel] = useState(LAYERS[1].id)
  const site = useRef<HTMLDivElement>(null)
  const drag = useRef<number | null>(null)
  const layer = LAYERS.find((l) => l.id === sel)!
  const named: Record<string, { name: string; fit?: string }[]> | null = gated?.coreNamed || null

  const drill = (pct?: number) => {
    if (phase !== 'idle') return
    if (pct != null) setSpot(Math.max(12, Math.min(88, pct)))
    setPhase('drilling'); sfx.loop('drill', 180, .06); buzz([20, 30, 20, 30, 20])
    const t0 = performance.now(), dur = REDUCED ? 200 : 2200
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / dur); setDepth(p)
      const b = site.current?.getBoundingClientRect()
      if (b && Math.random() < .4) sparks(b.left + b.width * (spot / 100), b.top + 300, 3)
      if (p < 1) requestAnimationFrame(tick); else { sfx.stopLoop('drill'); sfx.clunk(); setPhase('ready') }
    }
    requestAnimationFrame(tick)
  }
  useEffect(() => () => sfx.stopLoop('drill'), [])
  const down = (e: React.PointerEvent) => { if (phase !== 'ready') return; (e.currentTarget as Element).setPointerCapture(e.pointerId); drag.current = e.clientY + lift }
  const move = (e: React.PointerEvent) => {
    if (drag.current == null) return
    const v = Math.max(0, Math.min(TOTAL, drag.current - e.clientY)); setLift(v)
    if (v >= TOTAL * .92) { drag.current = null; pulled() }
  }
  const up = () => { if (drag.current != null && lift < TOTAL * .92) setLift(0); drag.current = null }
  const pulled = () => { setLift(TOTAL); setPhase('pulled'); sfx.pass(); buzz(40); burst(site.current!, undefined, 30); complete('core', site.current) }
  const autoPull = () => { if (phase === 'idle') { drill(); setTimeout(() => autoLift(), REDUCED ? 250 : 2400) } else if (phase === 'ready') autoLift() }
  const autoLift = () => { let v = 0; const id = setInterval(() => { v += TOTAL / 20; setLift(Math.min(TOTAL, v)); if (v >= TOTAL) { clearInterval(id); pulled() } }, 30) }

  let y = 0
  const stack = LAYERS.map((l) => { const top = y; y += l.h; return { ...l, top } })

  return (
    <div className="core-view view-pad">
      <div className="eyebrow">Under the surface · architecture</div>
      <h1>The core sample</h1>
      <p className="lead">Every road is only as good as what's underneath. Drill anywhere on the test section and pull the core to see how the solution is built, layer by layer.</p>

      <div className="core-grid">
        <div className="core-site" ref={site}>
          <div className="cs-surface hand" onPointerDown={(e) => { if (phase === 'idle') { const b = e.currentTarget.getBoundingClientRect(); drill((e.clientX - b.left) / b.width * 100) } }} title="Click to drill here">
            <div className="cs-center" />
            {phase === 'idle' && <div className="cs-hint grab-hint">Click anywhere on the road to drill</div>}
          </div>
          <div className="cs-section">
            {stack.map((l) => <div key={l.id} className={`cs-layer ${l.id}`} style={{ height: l.h }}><span>{l.name}</span></div>)}
            {phase !== 'idle' && <div className="cs-hole" style={{ left: `${spot}%`, height: phase === 'drilling' ? depth * TOTAL : TOTAL }} />}
          </div>
          {(phase === 'drilling') && (
            <div className="rig" style={{ left: `${spot}%` }} aria-hidden="true">
              <div className="rig-motor" /><div className="rig-bit" style={{ height: 70 + depth * TOTAL }}><i /></div>
            </div>
          )}
          {(phase === 'ready' || phase === 'pulled') && (
            <div className="core-pull" style={{ left: `${spot}%`, transform: `translate(-50%, ${-lift}px)`, transition: drag.current == null ? 'transform .4s cubic-bezier(.2,.9,.3,1.2)' : 'none' }}>
              <div className={`core-handle ${phase === 'ready' ? 'hand grab-hint' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="slider" aria-label="Core handle: drag up to pull the core" aria-valuenow={Math.round(lift / TOTAL * 100)} tabIndex={0} data-keys onKeyDown={(e) => { if (e.key === 'ArrowUp' || e.key === 'Enter') autoLift() }}><i /></div>
              <div className="core-cyl">
                {stack.map((l) => <button key={l.id} className={`core-seg ${l.id} ${sel === l.id ? 'on' : ''}`} style={{ height: l.h }} onClick={() => { setSel(l.id); sfx.click() }} aria-label={l.name} disabled={phase !== 'pulled'} />)}
              </div>
            </div>
          )}
          {phase === 'ready' && <div className="big-hint">Grab the T-handle and pull the core straight up ↑</div>}
          <div className="core-actions">
            {phase !== 'pulled' && <button className="btn small" onClick={autoPull}><Icon n="spark" s={14} /> Drill and pull it for me</button>}
            {phase === 'pulled' && <button className="btn small ghost" onClick={() => { setPhase('idle'); setLift(0); setDepth(0) }}><Icon n="reset" s={14} /> Drill again</button>}
          </div>
        </div>

        <aside className={`core-report ${phase === 'pulled' ? 'on' : ''}`}>
          <div className="cr-head"><b>Core report</b><span>TS-26 · Station {Math.round(spot * 12)}+00</span></div>
          <div className="cr-tabs">{LAYERS.map((l) => <button key={l.id} className={sel === l.id ? 'on' : ''} onClick={() => setSel(l.id)}><i style={{ background: l.color }} />{l.name}</button>)}</div>
          <div className="cr-body">
            <div className="eyebrow">{layer.metaphor}</div>
            <h3>{layer.title}</h3>
            <p>{layer.body}</p>
            <ul>{layer.items.map((it) => <li key={it}><Icon n="check" s={14} w={3} />{it}</li>)}</ul>
            {named?.[layer.id] ? (
              <div className="cr-named"><div className="eyebrow" style={{ color: '#8CC8F7' }}>Scale House view · AMI's systems</div>
                {named[layer.id].map((n) => <div key={n.name} className="cr-n"><span>{n.name}</span>{n.fit && <em className={`fit ${n.fit}`}>{n.fit}</em>}</div>)}
              </div>
            ) : (
              <button className="btn small ghost" onClick={() => nav('/scale-house')}><Icon n="lock" s={14} /> Evaluators: see AMI's named systems in the Scale House</button>
            )}
          </div>
          {phase !== 'pulled' && <div className="cr-lock">Pull the core to read the full report</div>}
        </aside>
      </div>
    </div>
  )
}
