import { useEffect, useRef, useState } from 'react'
import { MileShell, type Beat } from './engine'
import { SfWindow, SfHeader, SfPath, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'

const beats: Beat[] = [
  { id: 'wind', title: 'Let the days go by', body: 'It\'s year three. The trial looks good, then the summer gets busy. Nobody calls the county.', do: 'Turn the crank to run the calendar forward 21 days.', check: '21 quiet days pass' },
  { id: 'beacon', title: 'The deal raises its hand', body: 'After 21 days with no activity, the opportunity flags itself. Nobody has to remember to look.', do: 'Tap the flashing beacon.', check: 'Stall detected' },
  { id: 'step', title: 'Pick the next step', body: 'One tap creates a dated task for the owner. The reminder resets the moment something happens on the deal.', do: 'Choose a next step on the record.', check: 'Next step scheduled' },
  { id: 'summary', title: 'Tomorrow at 7:00', body: 'The sales leader sees stalled deals and what\'s being done about them in the morning summary, without asking.', do: 'Tap "Preview tomorrow\'s 7:00 summary".', check: 'Leader sees it' },
]
const pass = { goal: 'A seven-month silence became a 21-day nudge.', ask: 'Next-step reminders for stalled deals and daily summaries for leaders.' }
const STEPS = ['Share year-2 trial results with Dana', 'Invite Dana to the fall field day', 'Call to review spec timing']

function Sim({ api }: { api: any }) {
  const [days, setDays] = useState(0)
  const [rot, setRot] = useState(0)
  const [seen, setSeen] = useState(false)
  const [step, setStep] = useState<string | null>(null)
  const [summary, setSummary] = useState(false)
  const crank = useRef<HTMLDivElement>(null)
  const drag = useRef<{ a: number; total: number } | null>(null)
  const alarm = days >= 21 && !step

  const addDays = (d: number) => setDays((cur) => {
    const n = Math.min(21, cur + d)
    if (n !== cur) sfx.click()
    if (n >= 21 && cur < 21) { sfx.alarm(); buzz([60, 40, 60]); setTimeout(() => api.done('wind'), 200) }
    return n
  })
  const ang = (e: React.PointerEvent) => { const b = crank.current!.getBoundingClientRect(); return Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) }
  const down = (e: React.PointerEvent) => { if (days >= 21) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); drag.current = { a: ang(e), total: 0 } }
  const move = (e: React.PointerEvent) => {
    if (!drag.current) return
    const a = ang(e); let d = a - drag.current.a; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2
    drag.current.a = a
    if (d > 0) { drag.current.total += d; setRot((r) => r + d * 180 / Math.PI); const per = Math.PI / 6; while (drag.current.total >= per) { drag.current.total -= per; addDays(1) } }
  }
  const up = () => { drag.current = null }
  const tapBeacon = () => { if (days < 21 || seen) return; setSeen(true); sfx.tick(); api.done('beacon') }
  const choose = (s: string) => { if (!seen || step) return; setStep(s); setDays(0); sfx.tick(); api.done('step') }
  const sum = () => { if (!step) return; setSummary(true); api.done('summary') }

  useEffect(() => { api.register((id: string) => { if (id === 'wind') { const t = setInterval(() => { setRot((r) => r + 30); addDays(1) }, 70); setTimeout(() => clearInterval(t), 70 * 22) } if (id === 'beacon') tapBeacon(); if (id === 'step') choose(STEPS[0]); if (id === 'summary') sum() }) })

  return (
    <>
      <div className="sim-field quiet">
        <span className="chip y f-label">In the field · year three, mid-summer</span>
        <button className={`beacon ${alarm ? 'on' : ''} ${seen ? 'seen' : ''}`} onClick={tapBeacon} aria-label="Amber beacon" disabled={days < 21}>
          <div className="bc-dome"><div className="bc-beam" /></div><div className="bc-base" />
        </button>
        <div className="flip">
          <div className="flip-l">Days since last activity</div>
          <div className="flip-n">{String(days).padStart(2, '0').split('').map((c, k) => <span key={k + c + days}>{c}</span>)}</div>
          <div className="flip-s">Wabash Bend · J-Band® spec-in</div>
        </div>
        <div className="crank-wrap">
          <div className={`crank ${days < 21 ? 'grab-hint hand' : ''}`} ref={crank} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="slider" aria-label="Calendar crank" aria-valuenow={days} aria-valuemin={0} aria-valuemax={21} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') addDays(1) }} data-keys>
            <div className="crank-arm" style={{ transform: `rotate(${rot}deg)` }}><div className="crank-knob" /></div>
            <div className="crank-hub" />
          </div>
          <span className="mono muted">Turn clockwise</span>
        </div>
        {days < 21 && <div className="big-hint">Turn the crank to let the summer slip by ↻</div>}
        {alarm && !seen && <div className="big-hint" style={{ borderColor: 'var(--amber)' }}>The beacon is flashing. Tap it.</div>}
      </div>
      <div className="sim-record">
        <SfWindow title="Opportunity">
          <SfHeader icon="O" color="#FF5D2D" kind="Opportunity" title="J-Band® spec-in · Wabash Bend County" sub="Owner: Walt R. · Close: spring 2030" />
          <div className="sfcard"><SfPath stages={['Trial', 'Monitoring', 'Spec-in review', 'Specified', 'Project sale']} at={1} /></div>
          {seen && !step && (
            <div className="sfcard stall"><h5>⚠ No activity in 21 days</h5><p style={{ margin: '0 0 8px', fontSize: 12.5 }}>Pick a next step. It becomes a dated task for the owner.</p>
              <div className="sfchips">{STEPS.map((s) => <button key={s} className={`sfchip ${api.at('step') ? 'hint' : ''}`} onClick={() => choose(s)}>{s}</button>)}</div>
            </div>
          )}
          <div className="sfcard"><SfFields rows={[['Last activity', step ? 'Today' : days ? `${days} days ago` : 'Today', !!step], ['Next step', step || '—', !!step], ['Trial status', 'Year 2 results: on track'], ['Stall alert', days >= 21 && !step ? 'ON' : 'Off', days >= 21]]} /></div>
          {step && <Toast>Task created · due in 3 days · reminder reset</Toast>}
          {step && !summary && <button className="sfbtn out" onClick={sum}>Preview tomorrow's 7:00 summary</button>}
          {summary && (
            <div className="sfcard email"><h5>✉ 7:00 · Specialty Products daily summary</h5>
              <SfFeed items={[{ icon: 'bolt', text: <><b>1 stalled deal re-engaged:</b> Wabash Bend J-Band® spec-in</>, when: `Next step: ${step}`, tone: 'warn' }, { icon: 'check', text: '4 visits logged yesterday · 2 trials updated', tone: 'ok' }, { icon: 'spark', text: 'Pipeline in spec-in review: 7 deals' }]} />
              <div style={{ fontSize: 10.5, color: '#747474', marginTop: 6 }}>Illustrative figures</div>
            </div>
          )}
        </SfWindow>
      </div>
    </>
  )
}

export default function MM4({ onNext }: { onNext: () => void }) {
  return <MileShell n={4} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
