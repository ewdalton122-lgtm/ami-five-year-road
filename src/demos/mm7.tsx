import { useEffect, useRef, useState } from 'react'
import { MileShell, Draggable, type Beat } from './engine'
import { SfWindow, SfHeader, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { burst } from '../lib/fx'

const beats: Beat[] = [
  { id: 'coat', title: 'Coat the tie', body: 'Tietan™ is a polymer-modified coating for the top of wood railroad ties. It sheds water, seals checks and splits, and flexes with the wood.', do: 'Drag the applicator across the tie, end to end.', check: 'Tie coated' },
  { id: 'import', title: 'Bring in the contact list', body: 'Railroad deals come with big contact lists. Import the spreadsheet once; duplicates are merged on the way in.', do: 'Tap "Import contacts" on the account.', check: '412 contacts, 38 merged' },
  { id: 'roles', title: 'Who actually decides?', body: 'On most railroads engineering decides, operations influences, and procurement arrives late. Put each hard hat where they belong.', do: 'Drag hard hats into the role slots (one in each).', check: 'Roles mapped' },
  { id: 'quote', title: 'From trial to quote', body: 'A bridge-deck trial turns into a quote, and the right people are already on it.', do: 'Tap "Create quote opportunity".', check: 'Trial → quote' },
]
const pass = { goal: 'Hundreds of rail contacts, and the next call goes to the person who decides.', ask: 'Contact role mapping and large contact lists for the Tietan™ team.' }
const BINS = 24
const HATS = [
  { id: 'chief', name: 'Chief Engineer', dept: 'Engineering', hint: 'decider', color: '#FFFFFF' },
  { id: 'ops', name: 'VP Operations', dept: 'Operations', hint: 'influencer', color: '#2E7DD7' },
  { id: 'proc', name: 'Procurement Mgr', dept: 'Procurement', hint: 'gatekeeper', color: '#3BA755' },
  { id: 'bridge', name: 'Bridge Engineer', dept: 'Engineering', hint: 'decider', color: '#FFFFFF' },
]
const SLOTS = [{ id: 'decider', label: 'Decision-maker' }, { id: 'influencer', label: 'Influencer' }, { id: 'gatekeeper', label: 'Gatekeeper' }]

function Sim({ api }: { api: any }) {
  const [bins, setBins] = useState<boolean[]>(Array(BINS).fill(false))
  const [appX, setAppX] = useState<number | null>(null)
  const [imported, setImported] = useState(0) // 0, 1 importing, 2 done
  const [placed, setPlaced] = useState<Record<string, string>>({})
  const [quoted, setQuoted] = useState(false)
  const tie = useRef<HTMLDivElement>(null)
  const painting = useRef(false)
  const coated = bins.filter(Boolean).length / BINS >= .92
  const rolesOk = SLOTS.every((s) => Object.values(placed).includes(s.id))

  useEffect(() => { sfx.bell() }, [])
  const paintAt = (clientX: number) => {
    const b = tie.current!.getBoundingClientRect(); const x = (clientX - b.left) / b.width
    setAppX(Math.max(0, Math.min(1, x)))
    const k = Math.floor(x * BINS)
    setBins((cur) => {
      if (k < 0 || k >= BINS) return cur
      const n = [...cur]; for (let j = k - 1; j <= k + 1; j++) if (j >= 0 && j < BINS) n[j] = true
      if (n.filter(Boolean).length / BINS >= .92 && cur.filter(Boolean).length / BINS < .92) { setTimeout(() => { sfx.tick(); buzz(30); burst(tie.current!, undefined, 24); api.done('coat') }, 100) }
      return n
    })
  }
  const down = (e: React.PointerEvent) => { if (coated) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); painting.current = true; sfx.loop('coat', 500, .04); paintAt(e.clientX) }
  const move = (e: React.PointerEvent) => { if (painting.current) paintAt(e.clientX) }
  const up = () => { painting.current = false; sfx.stopLoop('coat') }
  useEffect(() => () => sfx.stopLoop('coat'), [])
  const doImport = () => { if (!coated || imported) return; setImported(1); setTimeout(() => { setImported(2); sfx.tick(); api.done('import') }, 1300) }
  const place = (hat: string, slot: string | null) => {
    if (imported < 2 || !slot || !SLOTS.find((s) => s.id === slot)) return false
    const next = { ...placed, [hat]: slot }; setPlaced(next); sfx.thud()
    if (SLOTS.every((s) => Object.values(next).includes(s.id))) setTimeout(() => api.done('roles'), 300)
    return true
  }
  const quote = () => { if (!rolesOk || quoted) return; setQuoted(true); api.done('quote') }

  useEffect(() => { api.register((id: string) => {
    if (id === 'coat') { let k = 0; const t = setInterval(() => { k++; setAppX(k / BINS); setBins((c) => c.map((v, j) => v || j <= k)); if (k >= BINS) { clearInterval(t); api.done('coat') } }, 50) }
    if (id === 'import') doImport()
    if (id === 'roles') { const m = { chief: 'decider', ops: 'influencer', proc: 'gatekeeper' }; setPlaced(m); sfx.thud(); setTimeout(() => api.done('roles'), 300) }
    if (id === 'quote') quote()
  }) })

  return (
    <>
      <div className="sim-field rail">
        <span className="chip y f-label">In the field · Prairie Junction Short Line</span>
        <div className="xbuck" aria-hidden="true"><div className="xb-sign"><span>RAILROAD</span><span>CROSSING</span></div><div className="xb-lights"><i /><i /></div><div className="xb-post" /></div>
        <div className="tie-area">
          <div className="rails-bg" aria-hidden="true"><i /><i /></div>
          <div className={`tie ${coated ? 'done' : 'hand'}`} ref={tie} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} role="slider" aria-label="Wood tie: drag the applicator across" aria-valuenow={Math.round(bins.filter(Boolean).length / BINS * 100)} tabIndex={0} data-keys onKeyDown={(e) => { if (e.key === 'ArrowRight') paintAt(tie.current!.getBoundingClientRect().left + ((appX ?? 0) + .05) * tie.current!.getBoundingClientRect().width) }}>
            <div className="tie-wood"><i /><i /><i /><i /></div>
            <div className="tie-coat">{bins.map((v, k) => <span key={k} className={v ? 'on' : ''} />)}</div>
            {!coated && <div className={`applicator ${appX == null ? 'grab-hint' : ''}`} style={{ left: `${(appX ?? 0) * 100}%` }}><div className="ap-handle" /><div className="ap-blade" /></div>}
          </div>
          <div className="tie-l">{coated ? 'Coated: sheds water, seals checks and splits' : 'Untreated tie: checks and splits take on water'}</div>
        </div>
        {imported === 2 && (
          <div className="hats">
            {HATS.filter((h) => !placed[h.id]).map((h) => (
              <Draggable key={h.id} id={h.id} className="hat" label={`${h.name}: drag into a role`} onDrop={(t) => place(h.id, t === '__key' ? h.hint : t)}>
                <svg viewBox="0 0 60 36" width="58" height="35" aria-hidden="true"><path d="M6 28 Q6 6 30 6 Q54 6 54 28 Z" fill={h.color} stroke="#1B1D1F" strokeWidth="2" /><rect x="2" y="27" width="56" height="6" rx="3" fill={h.color} stroke="#1B1D1F" strokeWidth="2" /><rect x="27" y="6" width="6" height="22" fill="rgba(0,0,0,.12)" /></svg>
                <b>{h.name}</b><span>{h.dept}</span>
              </Draggable>
            ))}
          </div>
        )}
        {!coated && <div className="big-hint">Drag the applicator across the tie →</div>}
        {imported === 2 && !rolesOk && <div className="big-hint">Drag hard hats into the role slots →</div>}
      </div>
      <div className="sim-record">
        <SfWindow title="Account">
          <SfHeader icon="A" color="#5867E8" kind="Account · Tietan™ · Short line railroad" title="Prairie Junction Short Line" sub="Owner: Tietan rep · Railway Innovative Solutions" />
          <div className="sfcard"><SfFields rows={[['Contacts', imported === 2 ? '412 (38 duplicates merged)' : imported === 1 ? 'Importing…' : '12', imported === 2], ['Segment', 'Short line'], ['Current trial', 'Bridge deck · 1,200 ties', coated], ['Buying roles mapped', rolesOk ? 'Yes' : `${Object.keys(placed).length} of 3`, rolesOk]]} />
            {coated && !imported && <button className="sfbtn" style={{ marginTop: 8 }} onClick={doImport}>Import contacts (spreadsheet)</button>}
            {imported === 1 && <div className="imp-bar"><i /></div>}
          </div>
          {imported === 2 && (
            <div className="sfcard"><h5>Buying roles</h5>
              <div className="slots">{SLOTS.map((s) => (
                <div key={s.id} className={`slot ${Object.values(placed).includes(s.id) ? 'full' : 'drop-hot'}`} data-drop={s.id}>
                  <span>{s.label}</span>
                  {HATS.filter((h) => placed[h.id] === s.id).map((h) => <b key={h.id} className={h.hint === s.id ? '' : 'odd'}>{h.name}{h.hint !== s.id && <em> · usually {SLOTS.find((x) => x.id === h.hint)!.label.toLowerCase()}</em>}</b>)}
                </div>))}
              </div>
            </div>
          )}
          {rolesOk && !quoted && <button className="sfbtn" onClick={quote}>Create quote opportunity</button>}
          {quoted && <><Toast>Opportunity: Tietan™ bridge deck · trial → quote</Toast><div className="sfcard"><SfFeed items={[{ icon: 'spark', text: 'Opportunity · Bridge deck ties · Quote', when: 'Decision-maker: Chief Engineer · Gatekeeper in the loop early', tone: 'ok' }]} /></div></>}
        </SfWindow>
      </div>
    </>
  )
}

export default function MM7({ onNext }: { onNext: () => void }) {
  return <MileShell n={7} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
