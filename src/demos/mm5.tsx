import { useEffect, useRef, useState } from 'react'
import { MileShell, type Beat } from './engine'
import { SfWindow, SfHeader, SfPath, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { burst } from '../lib/fx'

const STAGES = ['Trial', 'Monitoring', 'Spec-in review', 'Specified', 'Project sale']
const beats: Beat[] = [
  { id: 'b1', title: 'Trial → Monitoring', body: 'The joint trial is down. Stages are AMI\'s own, built for multi-year cycles, not a generic five-step funnel.', do: 'Pull the lever to the next detent.', check: 'Monitoring, with results attached' },
  { id: 'b2', title: '→ Spec-in review', body: 'Two years of results go to the county engineer as one review packet, straight from the trial record.', do: 'Pull the lever to Spec-in review.', check: 'Review packet sent' },
  { id: 'b3', title: '→ Specified', body: 'The county adds the product to its spec for longitudinal joints. This is the win AMI\'s specialty team plays for.', do: 'Pull the lever to Specified.', check: 'Added to the county spec' },
  { id: 'b4', title: '→ Project sale, with a reason', body: 'Specified products turn into project opportunities. The win reason is captured once, so leaders can learn from it.', do: 'Pull to Project sale, then pick the win reason.', check: 'Win reason and projects' },
]
const pass = { goal: 'Trial to spec to projects, tracked across the years it really takes.', ask: 'Multi-year stages including spec-in, with win/loss reasons.' }
const REASONS = ['Trial performance data', 'Relationship and service', 'Spec requirement', 'Price']
const STEP_DEG = 26, START = -52

function Sim({ api }: { api: any }) {
  const [stage, setStage] = useState(0)
  const [drag, setDrag] = useState<number | null>(null)
  const [reason, setReason] = useState<string | null>(null)
  const lever = useRef<HTMLDivElement>(null)
  const maxAllowed = Math.min(4, api.i + 1) // the lever only moves one detent past the current beat
  const angle = drag ?? START + stage * STEP_DEG

  const advance = () => {
    setStage((s) => {
      if (s >= maxAllowed) return s
      const n = s + 1
      sfx.clunk(); buzz(40)
      if (n === 3) burst(document.querySelector('.spec-stamp-target') as Element, undefined, 40)
      setTimeout(() => { if (n < 4) api.done('b' + n) }, 250)
      return n
    })
  }
  const pivotAngle = (e: React.PointerEvent) => { const b = lever.current!.getBoundingClientRect(); const cx = b.left + b.width / 2, cy = b.bottom - 20; return Math.atan2(e.clientX - cx, cy - e.clientY) * 180 / Math.PI }
  const down = (e: React.PointerEvent) => { if (stage >= 4) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); setDrag(START + stage * STEP_DEG); sfx.click() }
  const move = (e: React.PointerEvent) => { if (drag == null) return; const cur = START + stage * STEP_DEG; const lim = START + maxAllowed * STEP_DEG; setDrag(Math.max(cur, Math.min(lim, pivotAngle(e)))) }
  const up = () => { if (drag == null) return; const cur = START + stage * STEP_DEG; if (drag - cur > STEP_DEG * .55) advance(); setDrag(null) }
  const pick = (r: string) => { if (stage < 4 || reason) return; setReason(r); sfx.tick(); api.done('b4') }

  useEffect(() => { api.register((id: string) => { if (id === 'b4') { if (stage < 4) { advance(); setTimeout(() => pick(REASONS[0]), 700) } else pick(REASONS[0]) } else advance() }) })

  return (
    <>
      <div className="sim-field specin">
        <span className="chip y f-label">In the field · from trial to spec</span>
        <div className="quadrant" ref={lever}>
          <svg viewBox="-160 -170 320 190" className="quad-svg" aria-hidden="true">
            <path d="M-140 0 A140 140 0 0 1 140 0" fill="none" stroke="#454b51" strokeWidth="26" />
            <path d="M-140 0 A140 140 0 0 1 140 0" fill="none" stroke="#FFC423" strokeWidth="26" pathLength={100} strokeDasharray={`${stage * 25} 100`} opacity=".85" style={{ transform: 'rotate(-2deg)', transition: 'stroke-dasharray .4s' }} />
            {STAGES.map((s, k) => { const a = (START + k * STEP_DEG) * Math.PI / 180; return (
              <g key={s}>
                <circle cx={Math.sin(a) * 140} cy={-Math.cos(a) * 140} r="9" fill={k <= stage ? '#1B1D1F' : '#2b2f33'} stroke={k <= stage ? '#FFC423' : '#6b7177'} strokeWidth="3" />
                <text x={Math.sin(a) * 172} y={-Math.cos(a) * 172 + 4} textAnchor="middle" fontSize="12" fontWeight="800" fill={k === stage ? '#FFC423' : '#A9B3BC'} fontFamily="Overpass">{s.toUpperCase()}</text>
              </g>) })}
          </svg>
          <div className={`lever ${stage < 4 ? 'hand' : ''}`} style={{ transform: `rotate(${angle}deg)`, transition: drag == null ? 'transform .35s cubic-bezier(.3,1.6,.5,1)' : 'none' }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            role="slider" aria-label="Stage lever" aria-valuetext={STAGES[stage]} tabIndex={0} data-keys onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') advance() }}>
            <div className="lever-rod" /><div className={`lever-grip ${stage < 4 ? 'grab-hint' : ''}`} />
          </div>
          <div className="lever-pivot" />
        </div>
        <div className="spec-stamp-target">{stage >= 3 && <div className="spec-stamp">SPECIFIED</div>}</div>
        {stage < 4 && <div className="big-hint">Pull the lever to the right, one detent at a time →</div>}
      </div>
      <div className="sim-record">
        <SfWindow title="Opportunity">
          <SfHeader icon="O" color="#FF5D2D" kind="Opportunity" title="J-Band® spec-in · Wabash Bend County" sub="Owner: Maya K. (took over from Walt R., history kept)" />
          <div className="sfcard"><SfPath stages={STAGES} at={stage} /></div>
          <div className="sfcard"><SfFields rows={[['Stage', STAGES[stage], true], ['Years in cycle', String(1 + stage * .75).slice(0, 4), true], ['Trial results', stage >= 1 ? 'Years 1–2 attached' : '—', stage >= 1], ['Spec status', stage >= 3 ? 'In county spec' : stage >= 2 ? 'Under review' : '—', stage >= 2], ['Win reason', reason || '—', !!reason], ['Project opps', stage >= 4 && reason ? '3 open' : '—', !!reason]]} /></div>
          {stage >= 4 && !reason && <div className="sfcard"><h5>Why did we win?</h5><div className="sfchips">{REASONS.map((r) => <button key={r} className="sfchip hint" onClick={() => pick(r)}>{r}</button>)}</div></div>}
          <div className="sfcard"><h5>Stage history</h5><SfFeed items={STAGES.slice(0, stage + 1).map((s, k) => ({ icon: k === stage ? 'arrow' : 'check', text: s, when: ['May 2027', 'Jun 2027', 'Oct 2029', 'Mar 2030', 'Apr 2030'][k], tone: k < stage ? 'ok' as const : undefined }))} /></div>
          {reason && <><Toast>3 project opportunities created from the spec</Toast><div className="sfcard"><SfFeed items={['CR 1956 overlay · 2030 letting', 'CR 400 E resurfacing', 'Bridge approach joints · 4 sites'].map((p) => ({ icon: 'spark', text: p, when: 'Project sale · J-Band®', tone: 'ok' as const }))} /></div></>}
        </SfWindow>
      </div>
    </>
  )
}

export default function MM5({ onNext }: { onNext: () => void }) {
  return <MileShell n={5} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
