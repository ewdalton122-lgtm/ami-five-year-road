import { useEffect, useRef, useState } from 'react'
import { MileShell, Draggable, type Beat } from './engine'
import { SfPhone, SfHeader, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { Icon } from '../ui/icons'

const beats: Beat[] = [
  { id: 'lift', title: 'Pick up the handset', body: 'Reps live in the truck, not at a laptop. Logging a visit should feel like keying the radio.', do: 'Drag the handset up off its hook.', check: 'Handset lifted' },
  { id: 'talk', title: 'Say what happened', body: 'Hold the key and talk for twenty seconds, the way you\'d tell your manager. No browser support? Type it, or use the sample.', do: 'Hold to talk, or tap "Use the sample note".', check: 'Visit dictated' },
  { id: 'save', title: 'Check and save', body: 'The note is matched to the account and the contact, with their role, the product, the road and the timing. Fix anything with a tap.', do: 'Tap "Save visit".', check: 'Matched and saved' },
  { id: 'task', title: 'Next step, on the calendar', body: 'The next step becomes a task with a due date, and the visit shows up on the team dashboard. Back on the road.', do: 'Tap "Done".', check: 'Next step created' },
]
const pass = { goal: 'Twenty seconds in the truck became a complete visit record.', ask: 'Voice site-visit logging on mobile with minimal required fields.' }
const SAMPLE = 'Met Dana Ortiz, the county engineer at Wabash Bend County. She wants a J-Band trial on County Road 1956 in May. Send the spec sheet and a sample by Friday.'

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
export function parseVisit(raw: string) {
  const t = raw.replace(/\s+/g, ' ').trim(), l = t.toLowerCase()
  const r: Record<string, string> = {}
  const county = t.match(/([A-Z][a-z]+(?: [A-Z][a-z]+)?) County/); r.account = county ? `${county[1]} County Hwy Dept` : 'Wabash Bend County Hwy Dept'
  const met = t.match(/(?:met|talked to|spoke with|saw)\s+(?:with\s+)?([A-Z][a-z]+(?: [A-Z][a-z]+)?)/); if (met) r.contact = met[1]
  if (/county engineer|superintendent|highway engineer|chief engineer/.test(l)) r.role = 'Decision-maker'
  else if (/inspector|foreman|operations|crew/.test(l)) r.role = 'Influencer'
  else if (/purchasing|procurement|buyer/.test(l)) r.role = 'Gatekeeper'
  const P: [RegExp, string][] = [[/j-?band|joint/, 'J-Band® VRAM'], [/rpe|rejuven|amiguard/, 'AMIGUARD™ RPE-R'], [/e-?flex|micro ?surf/, 'eFlex® micro surfacing'], [/t-?bond|tack/, 'AMIBOND™ T-Bond®'], [/chip seal/, 'Chip seal'], [/fog seal/, 'Fog seal'], [/ccpr|recycl|reclaim/, 'Cold recycling'], [/tietan|ties?\b/, 'Tietan™']]
  for (const [re, name] of P) if (re.test(l)) { r.product = name; break }
  const road = t.match(/\b(County Road|CR|State Route|SR|US|Route)\s?-?(\d{1,4})/i); if (road) r.road = `${road[1].length <= 2 ? road[1].toUpperCase() : road[1]} ${road[2]}`
  const mo = MONTHS.find((m) => new RegExp(`\\b${m}\\b`).test(l)); if (mo) r.when = mo[0].toUpperCase() + mo.slice(1)
  else { const s = l.match(/next (spring|summer|fall|week|month|season)/); if (s) r.when = 'Next ' + s[1] }
  if (/trial|test section|demo/.test(l)) r.type = 'Field trial'
  else if (/quote|bid|price/.test(l)) r.type = 'Quote'
  const nx = t.match(/\b(send|ship|schedule|quote|call|email|set up|book)\s+([^.;]+?)(?:\s+by\s+([a-z ]+?))?(?:[.;]|$)/i)
  if (nx) { r.next = (nx[1][0].toUpperCase() + nx[1].slice(1) + ' ' + nx[2]).replace(/\bthe\b /gi, '').trim(); if (nx[3]) r.due = nx[3].trim().replace(/^\w/, (c) => c.toUpperCase()) }
  return r
}

function Sim({ api }: { api: any }) {
  const [lifted, setLifted] = useState(false)
  const [listening, setListening] = useState(false)
  const [text, setText] = useState('')
  const [typed, setTyped] = useState('')
  const [parsed, setParsed] = useState<Record<string, string> | null>(null)
  const [saved, setSaved] = useState(false)
  const [taskDone, setTaskDone] = useState(false)
  const rec = useRef<any>(null)
  const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

  const lift = () => { if (lifted) return; setLifted(true); sfx.squelch(); buzz(20); api.done('lift') }
  const handle = (raw: string) => {
    if (!raw.trim()) return
    const p = parseVisit(raw)
    if (Object.keys(p).length < 3) { setText(raw + '  (I caught very little there. Try naming the county, the person, the product and the next step.)'); return }
    setParsed(p); sfx.squelch(); api.done('talk')
  }
  const typewrite = (s: string) => {
    let k = 0; setText('')
    const id = setInterval(() => { k += 3; setText(s.slice(0, k)); if (k >= s.length) { clearInterval(id); handle(s) } }, 18)
  }
  const startTalk = () => {
    if (!lifted || parsed) return
    sfx.squelch()
    if (!SR) { setListening(true); return }
    try {
      const r = new SR(); rec.current = r
      r.lang = 'en-US'; r.interimResults = true; r.continuous = true
      let final = ''
      r.onresult = (e: any) => { let s = ''; for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript; final = s; setText(s) }
      r.onend = () => { setListening(false); if (final) handle(final) }
      r.onerror = () => { setListening(false) }
      r.start(); setListening(true)
    } catch { setListening(false) }
  }
  const stopTalk = () => { if (rec.current) { try { rec.current.stop() } catch { /* */ } rec.current = null } }
  const save = () => { if (!parsed) return; setSaved(true); sfx.tick(); api.done('save') }
  const finish = () => { if (!saved) return; setTaskDone(true); api.done('task') }

  useEffect(() => { api.register((id: string) => { if (id === 'lift') lift(); if (id === 'talk') { if (!lifted) setLifted(true); typewrite(SAMPLE) } if (id === 'save') save(); if (id === 'task') finish() }) })
  useEffect(() => () => stopTalk(), [])

  const F = parsed || {}
  return (
    <>
      <div className="sim-field cab">
        <span className="chip y f-label">In the field · the truck cab</span>
        <div className="windshield"><div className="wsroad" /><span>COUNTY ROAD 1956</span></div>
        <div className="dash">
          <div className="cb">
            <div className="cb-face"><div className="cb-ch">19</div><div className="cb-meter"><i style={{ width: listening ? '80%' : lifted ? '20%' : '0%' }} /></div><div className="cb-knobs"><span /><span /><span /></div></div>
            <div className="cb-brand">AMI · CH 19</div>
          </div>
          <div className="hook" data-drop="hook" />
          <svg className="cord" viewBox="0 0 200 160" aria-hidden="true"><path d={lifted ? 'M10 20 C 40 80, 70 10, 90 70 S 130 30, 170 40' : 'M10 20 C 30 60, 50 40, 70 80 S 110 120, 150 110'} fill="none" stroke="#111" strokeWidth="5" strokeDasharray="3 2" /></svg>
          {!lifted ? (
            <Draggable id="handset" className="handset-wrap" label="CB handset: drag up to lift" onDrop={(t, _x, y) => { if (t !== 'hook') { lift(); return true } return false }}>
              <div className="handset"><div className="hs-grill" /><div className="hs-key" /></div>
            </Draggable>
          ) : (
            <div className="handset-wrap up">
              <div className="handset live">
                <div className="hs-grill" />
                <button className={`hs-ptt ${listening ? 'on' : ''}`} onPointerDown={startTalk} onPointerUp={stopTalk} onPointerLeave={stopTalk} disabled={!!parsed} aria-label="Hold to talk"><Icon n="mic" s={18} /> {parsed ? 'Logged' : listening ? 'Listening…' : 'Hold to talk'}</button>
              </div>
            </div>
          )}
        </div>
        <div className="cab-say">
          {text ? <p className="transcript">“{text}”</p> : <p className="muted">{lifted ? (SR ? 'Hold the key and describe the visit.' : 'Speech isn\'t available in this browser. Type the visit below or use the sample.') : 'The handset is on its hook.'}</p>}
          {lifted && !parsed && (
            <div className="cab-type">
              <form onSubmit={(e) => { e.preventDefault(); typewrite(typed) }}><textarea rows={2} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Or type it: Met… wants… send… by…" aria-label="Describe the visit" /><button className="btn small">Log it</button></form>
              <button className="btn small y" onClick={() => typewrite(SAMPLE)}>Use the sample note</button>
            </div>
          )}
        </div>
        {!lifted && <div className="big-hint">Lift the handset off the hook ↑</div>}
      </div>
      <div className="sim-record">
        <SfPhone title="Log a visit">
          {!parsed ? (
            <div className="sfcard" style={{ textAlign: 'center', color: '#747474', padding: '36px 10px' }}><Icon n="mic" s={28} /><p>Listening for your visit…</p></div>
          ) : (
            <>
              <SfHeader icon="A" color="#5867E8" kind="Account · matched 96%" title={F.account} sub={F.road ? `Site: ${F.road}` : undefined} />
              <div className="sfcard"><SfFields rows={[['Contact', F.contact || '—', !!F.contact], ['Role', F.role || '—', !!F.role], ['Product', F.product || '—', !!F.product], ['Visit type', F.type || 'Site visit', true], ['Timing', F.when || '—', !!F.when], ['Next step', F.next || '—', !!F.next]]} /></div>
              {!saved && <button className="sfbtn" onClick={save}>Save visit</button>}
              {saved && <Toast>Visit saved to {F.account}</Toast>}
              {saved && <div className="sfcard"><h5>Task created</h5><SfFeed items={[{ icon: 'check', text: <><b>{F.next || 'Follow up'}</b></>, when: `Due ${F.due || 'Friday'} · assigned to you`, tone: 'ok' }, { icon: 'cert', text: 'Team dashboard: 1 visit logged today', when: 'Visible to your sales leader' }]} /></div>}
              {saved && !taskDone && <button className="sfbtn" onClick={finish}>Done</button>}
              {taskDone && <Toast>Back on the road · fields typed by hand: 0</Toast>}
            </>
          )}
        </SfPhone>
      </div>
    </>
  )
}

export default function MM2({ onNext }: { onNext: () => void }) {
  return <MileShell n={2} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
