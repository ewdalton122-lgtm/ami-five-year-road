import { useEffect, useRef, useState } from 'react'
import { MileShell, Draggable, type Beat } from './engine'
import { SfWindow, SfHeader, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { burst } from '../lib/fx'

const beats: Beat[] = [
  { id: 'print', title: 'A complaint comes in', body: 'A county crew reports tack coat tracking on a fresh lift. It\'s logged in the ERP at the terminal, where sales never looks.', do: 'Press FEED on the ticket printer.', check: 'Complaint received from the ERP' },
  { id: 'tear', title: 'Tear it off', body: 'In real life the complaint would sit on a clipboard. Here, it\'s headed for the account.', do: 'Pull the ticket down to tear it at the perforation.', check: 'Ticket in hand' },
  { id: 'drop', title: 'Put it on the account', body: 'The complaint becomes a case on the key account. The account owner and the technical lead are alerted the same day.', do: 'Drag the ticket onto the account card.', check: 'Case on the account · owner alerted' },
  { id: 'resolve', title: 'Close the loop', body: 'Root cause and corrective action are recorded, and open issues sit beside the pipeline on the account, so nobody walks into a meeting blind.', do: 'Pick the root cause to close the case.', check: 'Resolved with root cause' },
]
const pass = { goal: 'The rep heard about the complaint before the customer had to bring it up.', ask: 'Issue tracking tied to the ERP complaint record and the key account.' }
const CAUSES = ['Application rate too high', 'Cure time too short before traffic', 'Product lot out of spec']

function Sim({ api }: { api: any }) {
  const [printed, setPrinted] = useState(0) // 0 → 1 (printing) → 2 (printed)
  const [torn, setTorn] = useState(false)
  const [dropped, setDropped] = useState(false)
  const [cause, setCause] = useState<string | null>(null)
  const [pull, setPull] = useState(0)
  const pd = useRef<number | null>(null)

  const feed = () => { if (printed) return; setPrinted(1); sfx.printer(); setTimeout(() => { setPrinted(2); api.done('print') }, 900) }
  const tear = () => { if (printed < 2 || torn) return; setTorn(true); setPull(0); sfx.tear(); buzz(25); api.done('tear') }
  const tdown = (e: React.PointerEvent) => { if (printed < 2 || torn) return; (e.currentTarget as Element).setPointerCapture(e.pointerId); pd.current = e.clientY }
  const tmove = (e: React.PointerEvent) => { if (pd.current == null) return; const dy = Math.max(0, e.clientY - pd.current); setPull(Math.min(60, dy)); if (dy > 55) { pd.current = null; tear() } }
  const tup = () => { pd.current = null; if (!torn) setPull(0) }
  const drop = () => { if (!torn || dropped) return false; setDropped(true); sfx.thud(); burst(document.querySelector('.acct-drop') as Element, undefined, 20); api.done('drop'); return true }
  const resolve = (c: string) => { if (!dropped || cause) return; setCause(c); sfx.tick(); api.done('resolve') }

  useEffect(() => { api.register((id: string) => { if (id === 'print') feed(); if (id === 'tear') tear(); if (id === 'drop') drop(); if (id === 'resolve') resolve(CAUSES[1]) }) })

  const Ticket = (
    <div className="ticket">
      <div className="tk-h">ERP · COMPLAINT</div>
      <div>NO. 48213 · 07/22/2030</div>
      <div>CUST: WABASH BEND CO HWY</div>
      <div>PROD: TACK · LOT 7731</div>
      <div>SITE: CR 400 E · MILE 3</div>
      <div>ISSUE: TRACKING ON FRESH LIFT</div>
      <div>LOGGED BY: TERMINAL 4</div>
      <div className="tk-perf" />
    </div>
  )
  return (
    <>
      <div className="sim-field office">
        <span className="chip y f-label">In the field · terminal office</span>
        <div className="printer">
          <div className="pr-top"><span className="pr-led" data-on={printed === 1} /><span>TERMINAL 4</span></div>
          <div className="pr-slot" />
          <button className={`pr-feed ${!printed ? 'grab-hint' : ''}`} onClick={feed} disabled={!!printed}>FEED</button>
          {printed > 0 && !torn && (
            <div className={`tk-out ${printed === 1 ? 'printing' : ''} ${printed === 2 ? 'hand grab-hint' : ''}`} style={{ transform: `translateY(${pull}px) rotate(${pull / 20}deg)` }} onPointerDown={tdown} onPointerMove={tmove} onPointerUp={tup} onPointerCancel={tup} role="button" aria-label="Ticket: pull down to tear" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') tear() }}>
              {Ticket}
            </div>
          )}
        </div>
        {torn && !dropped && (
          <Draggable id="ticket" className="tk-loose" label="Complaint ticket: drag onto the account" onDrop={(t) => (t === 'account' || t === '__key') ? drop() : false}>{Ticket}</Draggable>
        )}
        <div className="clipboard" aria-hidden="true"><div className="clip" /><span>Today: clipboard on the wall</span></div>
        {!printed && <div className="big-hint">Press FEED</div>}
        {printed === 2 && !torn && <div className="big-hint">Pull the ticket down to tear it ↓</div>}
        {torn && !dropped && <div className="big-hint">Drag the ticket onto the account →</div>}
      </div>
      <div className="sim-record">
        <SfWindow title="Account">
          <div className={`acct-drop ${torn && !dropped ? 'drop-hot' : ''}`} data-drop="account">
            <SfHeader icon="A" color="#5867E8" kind="Account · key account" title="Wabash Bend County Hwy Dept" sub="Owner: Maya K. · Technical lead: R. Ellis" />
          </div>
          <div className="acct-cols">
            <div className="sfcard"><h5>Pipeline</h5><SfFeed items={[{ icon: 'spark', text: 'CR 1956 overlay · J-Band®', when: 'Project sale' }, { icon: 'spark', text: 'Chip seal program 2031', when: 'Quote' }]} /></div>
            <div className={`sfcard ${dropped && !cause ? 'issue-open' : ''}`}><h5>Open issues ({dropped && !cause ? 1 : 0})</h5>
              {!dropped ? <div style={{ color: '#747474', fontSize: 12.5 }}>None on record</div> : <SfFeed items={[{ icon: 'bolt', text: 'Case 00048213 · Tack tracking', when: cause ? `Closed · ${cause}` : 'Open · from ERP complaint 48213', tone: cause ? 'ok' : 'warn' }]} />}
            </div>
          </div>
          {dropped && (
            <div className="sfcard"><h5>Alerts sent</h5><SfFeed items={[{ icon: 'user', text: 'Maya K. (account owner)', when: 'Mobile push · 2 min ago', tone: 'ok' }, { icon: 'user', text: 'R. Ellis (technical lead)', when: 'Email · 2 min ago', tone: 'ok' }]} /></div>
          )}
          {dropped && !cause && <div className="sfcard"><h5>Root cause</h5><div className="sfchips">{CAUSES.map((c) => <button key={c} className="sfchip hint" onClick={() => resolve(c)}>{c}</button>)}</div></div>}
          {dropped && <div className="sfcard"><SfFields rows={[['Case', '00048213', true], ['ERP complaint', '48213 (linked)'], ['Status', cause ? 'Closed in 3 days' : 'Working', !!cause], ['Corrective action', cause ? 'Crew guidance + follow-up visit' : '—', !!cause]]} /></div>}
          {cause && <Toast>Case closed · visible beside the pipeline</Toast>}
        </SfWindow>
      </div>
    </>
  )
}

export default function MM6({ onNext }: { onNext: () => void }) {
  return <MileShell n={6} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
