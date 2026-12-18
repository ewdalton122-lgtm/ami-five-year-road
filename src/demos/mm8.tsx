import { useEffect, useMemo, useRef, useState } from 'react'
import { MileShell, type Beat } from './engine'
import { SfWindow, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { rng } from '../lib/rand'

const beats: Beat[] = [
  { id: 'region', title: 'Pick a region', body: 'Six states, one record. The leader looks at any slice without asking anyone to rebuild a spreadsheet.', do: 'Turn the REGION dial.', check: 'Region filter' },
  { id: 'team', title: 'Pick a team', body: 'Specialty Products and Tietan™ share one platform, each with its own stages and its own view.', do: 'Turn the TEAM dial.', check: 'Team filter' },
  { id: 'drill', title: 'Find what\'s stuck', body: 'Stalled deals are the leading indicator. One tap shows which ones and what the next step is.', do: 'Tap the "Stalled" tile.', check: 'Drilled into stalled deals' },
  { id: 'send', title: 'Send the 7:00 summary', body: 'Every morning, the same view lands in the inbox: pipeline, stalls, visits logged and revenue by customer from the ERP.', do: 'Tap "Schedule 7:00 summary".', check: 'Daily summary scheduled' },
]
const pass = { goal: 'The leader sees the whole road without a Monday spreadsheet.', ask: 'Sales-leader dashboards: pipeline, activity, stalled deals, revenue by customer, daily summaries.' }
const REG = ['All', 'IN', 'IL', 'OH', 'KY', 'IA', 'WI']
const TEAM = ['Both', 'Specialty', 'Tietan™']
const HOR = ['Quarter', 'Year', '5 years']
const STAGES = ['Trial', 'Monitoring', 'Spec-in review', 'Specified', 'Project sale']

function Knob({ label, opts, v, set }: { label: string; opts: string[]; v: number; set: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const moved = useRef(false)
  const sweep = 260, a0 = -130
  const ang = a0 + (opts.length > 1 ? v / (opts.length - 1) : 0) * sweep
  const fromEvent = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect(); let a = Math.atan2(e.clientX - (b.left + b.width / 2), (b.top + b.height / 2) - e.clientY) * 180 / Math.PI
    a = Math.max(a0, Math.min(a0 + sweep, a)); const i = Math.round((a - a0) / sweep * (opts.length - 1))
    if (i !== v) { moved.current = true; set(i); sfx.click(); buzz(8) }
  }
  return (
    <div className="knob-wrap">
      <div className="knob-label">{label}</div>
      <div className="knob-dial">
        {opts.map((o, k) => { const a = (a0 + (opts.length > 1 ? k / (opts.length - 1) : 0) * sweep) * Math.PI / 180; return <span key={o} className={k === v ? 'on' : ''} style={{ left: `${50 + Math.sin(a) * 43}%`, top: `${50 - Math.cos(a) * 43}%` }}>{o}</span> })}
        <div ref={ref} className="knob hand grab-hint" style={{ transform: `rotate(${ang}deg)` }} role="slider" aria-label={label} aria-valuetext={opts[v]} tabIndex={0} data-keys
          onPointerDown={(e) => { (e.currentTarget as Element).setPointerCapture(e.pointerId); drag.current = true; moved.current = false }} onPointerMove={(e) => drag.current && fromEvent(e)} onPointerUp={() => { drag.current = false; if (!moved.current) { set((v + 1) % opts.length); sfx.click() } }}
          onKeyDown={(e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') set(Math.min(opts.length - 1, v + 1)); if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') set(Math.max(0, v - 1)) }}>
          <div className="knob-tick" />
        </div>
      </div>
    </div>
  )
}

function Sim({ api }: { api: any }) {
  const [reg, setReg] = useState(0)
  const [team, setTeam] = useState(0)
  const [hor, setHor] = useState(1)
  const [drill, setDrill] = useState(false)
  const [sent, setSent] = useState(false)

  const data = useMemo(() => {
    const r = rng(reg * 31 + team * 7 + hor * 3 + 5)
    const scale = (reg === 0 ? 1 : .22 + r() * .2) * (team === 0 ? 1 : team === 1 ? .78 : .3) * [0.35, 1, 3.2][hor]
    const pipe = STAGES.map(() => Math.round((4 + r() * 14) * scale))
    const stalled = Math.max(1, Math.round((3 + r() * 5) * Math.sqrt(scale)))
    const custs = ['Wabash Bend Co.', 'State DOT District 3', 'Prairie Junction SL', 'Lakeshore Paving', 'Tri-County Hwy'].map((c) => ({ c, v: Math.round((20 + r() * 80) * scale) })).sort((a, b) => b.v - a.v)
    const visits = Math.round((18 + r() * 30) * scale)
    return { pipe, stalled, custs, visits }
  }, [reg, team, hor])
  const maxP = Math.max(...data.pipe, 1), maxC = Math.max(...data.custs.map((c) => c.v), 1)

  const onReg = (i: number) => { setReg(i); if (api.at('region') && i !== 0) api.done('region') }
  const onTeam = (i: number) => { setTeam(i); if (api.at('team') && i !== 0) api.done('team') }
  const doDrill = () => { setDrill(true); sfx.tick(); api.done('drill') }
  const send = () => { if (!api.past('drill')) return; setSent(true); api.done('send') }
  useEffect(() => { api.register((id: string) => { if (id === 'region') onReg(1); if (id === 'team') onTeam(1); if (id === 'drill') doDrill(); if (id === 'send') send() }) })

  return (
    <>
      <div className="sim-field panel">
        <span className="chip y f-label">In the field · the terminal office, 7:00</span>
        <div className="ctrl-panel">
          <div className="cp-plate">AMI · SPECIALTY SALES · LEADER VIEW</div>
          <div className="knobs">
            <Knob label="REGION" opts={REG} v={reg} set={onReg} />
            <Knob label="TEAM" opts={TEAM} v={team} set={onTeam} />
            <Knob label="HORIZON" opts={HOR} v={hor} set={setHor} />
          </div>
          <div className="cp-screws"><i /><i /><i /><i /></div>
        </div>
        <div className="big-hint">Turn the dials: drag around, or use the arrow keys</div>
      </div>
      <div className="sim-record">
        <SfWindow title="Dashboard" tab="Leader dashboard">
          <div className="dash-filters"><span className="sfchip on">{REG[reg] === 'All' ? 'All six states' : REG[reg]}</span><span className="sfchip on">{TEAM[team] === 'Both' ? 'Specialty + Tietan™' : TEAM[team]}</span><span className="sfchip on">{HOR[hor]}</span></div>
          <div className="dash-grid">
            <div className="sfcard"><h5>Pipeline by stage (deals)</h5>{STAGES.map((s, k) => <div key={s} className="bar-row"><span>{s}</span><i><b style={{ width: `${data.pipe[k] / maxP * 100}%` }} /></i><em>{data.pipe[k]}</em></div>)}</div>
            <button className={`sfcard tile ${api.at('drill') ? 'hint' : ''}`} onClick={doDrill}><h5>Stalled 21+ days</h5><div className="tile-n warn">{data.stalled}</div><span>Tap to see which</span></button>
            <div className="sfcard tile"><h5>Visits logged</h5><div className="tile-n">{data.visits}</div><span>{HOR[hor].toLowerCase()} · mostly by voice</span></div>
            <div className="sfcard"><h5>Revenue by customer (ERP)</h5>{data.custs.map((c) => <div key={c.c} className="bar-row"><span>{c.c}</span><i><b style={{ width: `${c.v / maxC * 100}%`, background: '#3BA755' }} /></i><em>$[ ]</em></div>)}<div style={{ fontSize: 10.5, color: '#747474' }}>Relative, illustrative. Values from ERP history.</div></div>
          </div>
          {drill && <div className="sfcard"><h5>Stalled deals</h5><SfFeed items={[{ icon: 'bolt', text: 'Wabash Bend · J-Band® spec-in', when: 'Next step: share year-2 results · due Thu', tone: 'warn' }, { icon: 'bolt', text: 'District 3 · eFlex® micro surfacing trial', when: 'No next step · owner nudged', tone: 'warn' }, { icon: 'bolt', text: 'Prairie Junction SL · Tietan™ quote', when: 'Waiting on procurement', tone: 'warn' }]} /></div>}
          {drill && !sent && <button className="sfbtn" onClick={send}>Schedule 7:00 summary</button>}
          {sent && <Toast>Daily summary scheduled · 7:00 · Specialty leadership</Toast>}
        </SfWindow>
      </div>
    </>
  )
}

export default function MM8({ onNext }: { onNext: () => void }) {
  return <MileShell n={8} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
