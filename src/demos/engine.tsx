import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { complete } from '../shell/progress'
import { useStore } from '../store'
import { sfx } from '../ui/sound'
import { Icon } from '../ui/icons'

export type Beat = { id: string; title: string; body: string; do: string; check: string }
export type SimApi = {
  i: number
  beat: Beat | undefined
  finished: boolean
  auto: boolean
  /** advance if `id` is the current beat */
  done: (id: string) => void
  /** register the function autopilot / "Do this step" calls with the current beat id */
  register: (fn: (id: string) => void) => void
  at: (id: string) => boolean      // current beat is id
  past: (id: string) => boolean    // beat id already done
}

type Props = {
  n: number
  beats: Beat[]
  pass: { goal: string; ask: string }
  onNext?: () => void
  children: (api: SimApi) => ReactNode
}

/** Shared shell for every mile marker: guide, beat checklist, autopilot, PASS stamp. */
export function MileShell({ n, beats, pass, onNext, children }: Props) {
  const [i, setI] = useState(0)
  const [auto, setAuto] = useState(false)
  const [run, setRun] = useState(0)
  const [showPass, setShowPass] = useState(false)
  const [peek, setPeek] = useState(false)
  const perf = useRef<((id: string) => void) | null>(null)
  const iRef = useRef(0); iRef.current = i
  const isDone = useStore((s) => !!s.done['mm' + n])
  const beat = beats[i]
  const finished = i >= beats.length

  const done = useCallback((id: string) => {
    const b = beats[iRef.current]
    if (!b || b.id !== id) return
    const next = iRef.current + 1
    iRef.current = next
    setI(next); sfx.tick()
    if (next >= beats.length) { sfx.pass(); setTimeout(() => { setShowPass(true); complete('mm' + n, document.querySelector('.sim-pass')) }, 650) }
  }, [beats, n])
  const register = useCallback((fn: (id: string) => void) => { perf.current = fn }, [])
  const doStep = useCallback(() => { const b = beats[iRef.current]; if (!b) return; if (perf.current) perf.current(b.id); else done(b.id) }, [beats, done])
  const reset = () => { setI(0); iRef.current = 0; setShowPass(false); setPeek(false); setRun((r) => r + 1); perf.current = null }

  // autopilot
  useEffect(() => {
    if (!auto || finished) return
    const words = `${beat.title} ${beat.body}`.split(/\s+/).length
    const id = setTimeout(doStep, Math.max(2600, Math.min(5200, 1400 + words * 140)))
    return () => clearTimeout(id)
  }, [auto, i, finished, beat, doStep])

  // keys: A autopilot, R reset, Enter do step (when focus is on the body)
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea,select')) return
      const k = e.key.toLowerCase()
      if (k === 'a') setAuto((v) => !v)
      if (k === 'r') reset()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  const api: SimApi = {
    i, beat, finished, auto, done, register,
    at: (id) => beats[i]?.id === id,
    past: (id) => beats.findIndex((b) => b.id === id) < i,
  }

  return (
    <div className="sim">
      <div className="sim-guide">
        {!finished ? (
          <>
            <div className="mono muted">Step {i + 1} of {beats.length}</div>
            <h3>{beat.title}</h3>
            <p>{beat.body}</p>
            <div className="sim-do"><span className="mono">{auto ? 'Watch' : 'Your move'}</span>{beat.do}</div>
          </>
        ) : (
          <><div className="mono" style={{ color: '#7BE0A4' }}>All checks passed</div><h3>{pass.goal}</h3><p>{pass.ask}</p></>
        )}
        <div className="sim-ctl">
          <button className="btn small" aria-pressed={auto} onClick={() => { setAuto(!auto); sfx.click() }}><Icon n={auto ? 'pause' : 'play'} s={14} /> {auto ? 'Pause' : 'Autopilot'} <span className="kbd">A</span></button>
          {!finished && <button className="btn small" onClick={doStep}>Do this step for me</button>}
          <button className="btn small ghost" onClick={reset}><Icon n="reset" s={14} /> Start over <span className="kbd">R</span></button>
        </div>
        <ol className="sim-checks">
          {beats.map((b, k) => <li key={b.id} className={k < i ? 'on' : k === i ? 'cur' : ''}><span>{k < i ? '✓' : k + 1}</span>{b.check}</li>)}
        </ol>
        {isDone && <div className="chip ok" style={{ marginTop: 6 }}>Mile {n} passed · +7 condition</div>}
      </div>
      <div className="sim-grid" key={run}>
        {children(api)}
        {finished && showPass && peek && <button className="pass-mini" onClick={() => setPeek(false)}>PASS ✓</button>}
        {finished && showPass && !peek && (
          <div className="sim-pass" role="status">
            <div className="pass-stamp">PASS</div>
            <div className="mono">Mile {n} · {beats.length} of {beats.length} checks</div>
            <h3>{pass.goal}</h3>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn" onClick={reset}>Replay</button>
              <button className="btn ghost" onClick={() => setPeek(true)}>See the record</button>
              {onNext && <button className="btn y" onClick={onNext}>{n < 8 ? `Drive to Mile ${n + 1}` : 'See the certificate'} <Icon n="arrow" s={16} /></button>}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- drag helper: pointer drag with drop targets ([data-drop="id"]) ---------- */
export function Draggable({ id, onDrop, children, className = '', disabled, style, onStart, label }: {
  id: string; onDrop: (target: string | null, x: number, y: number) => boolean | void; children: ReactNode; className?: string; disabled?: boolean; style?: React.CSSProperties; onStart?: () => void; label?: string
}) {
  const [off, setOff] = useState({ x: 0, y: 0 })
  const [drag, setDrag] = useState(false)
  const start = useRef({ x: 0, y: 0 })
  const el = useRef<HTMLDivElement>(null)
  const down = (e: React.PointerEvent) => {
    if (disabled) return
    e.preventDefault(); (e.currentTarget as Element).setPointerCapture(e.pointerId)
    start.current = { x: e.clientX - off.x, y: e.clientY - off.y }; setDrag(true); onStart?.(); sfx.click()
  }
  const move = (e: React.PointerEvent) => { if (drag) setOff({ x: e.clientX - start.current.x, y: e.clientY - start.current.y }) }
  const up = (e: React.PointerEvent) => {
    if (!drag) return
    setDrag(false)
    const node = el.current; if (node) node.style.visibility = 'hidden'
    const under = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop]') as HTMLElement | null
    if (node) node.style.visibility = ''
    const keep = onDrop(under ? under.dataset.drop! : null, e.clientX, e.clientY)
    if (!keep) setOff({ x: 0, y: 0 })
  }
  return (
    <div ref={el} className={`drag hand ${drag ? 'dragging' : ''} ${disabled ? 'off' : 'grab-hint'} ${className}`} data-drag={id} aria-label={label} role="button" tabIndex={disabled ? -1 : 0}
      style={{ ...style, transform: `translate(${off.x}px, ${off.y}px)${drag ? ' rotate(-2deg) scale(1.04)' : ''}`, transition: drag ? 'none' : 'transform .35s cubic-bezier(.2,.9,.3,1.2)' }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { setDrag(false); setOff({ x: 0, y: 0 }) }}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDrop('__key', 0, 0) } }}>
      {children}
    </div>
  )
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
