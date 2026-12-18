import { useEffect, useState } from 'react'
import { MileShell, Draggable, type Beat } from './engine'
import { SfPhone, SfHeader, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { burst } from '../lib/fx'

const beats: Beat[] = [
  { id: 'scan', title: 'Scan the badge', body: 'A county engineer stops at the booth. No business-card fishbowl: the badge goes straight into the CRM.', do: 'Drag the badge down through the scanner slot.', check: 'Lead captured at the booth' },
  { id: 'interest', title: 'Tag what she cared about', body: 'One tap while the conversation is fresh. Four fields total, nothing more.', do: 'Tap the product she asked about on the phone.', check: 'Interest tagged' },
  { id: 'follow', title: 'Queue the follow-up', body: 'The follow-up email is drafted from the show\'s campaign and goes out tomorrow at 8:00, from the rep, not from a list.', do: 'Tap "Queue follow-up".', check: 'Follow-up queued' },
  { id: 'convert', title: 'Turn the lead into a deal', body: 'After the call, the lead becomes an account, a contact with a role, and an opportunity in one step.', do: 'Tap "Convert".', check: 'Account, contact, opportunity' },
  { id: 'credit', title: 'Give the show its credit', body: 'Campaign influence ties the opportunity back to the show, so trade-show spend shows up in the pipeline, not in anecdotes.', do: 'Tap "See campaign influence".', check: 'Show gets pipeline credit' },
]
const pass = { goal: 'A badge became pipeline, and the show got the credit.', ask: 'Trade-show lead capture and campaign-to-pipeline reporting on one record.' }
const PRODUCTS = ['J-Band® joint', 'AMIGUARD™ RPE-R', 'eFlex® micro', 'AMIBOND™ T-Bond®']

function Sim({ api }: { api: any }) {
  const [scanned, setScanned] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [interest, setInterest] = useState<string | null>(null)
  const [queued, setQueued] = useState(false)
  const [converted, setConverted] = useState(false)
  const [credit, setCredit] = useState(false)

  const scan = () => {
    if (scanned || scanning) return
    setScanning(true); sfx.whoosh()
    setTimeout(() => { setScanning(false); setScanned(true); sfx.beep(); buzz(30); burst(document.querySelector('.scanner') as Element, undefined, 16); api.done('scan') }, 650)
  }
  const pick = (p: string) => { if (!api.past('scan')) return; setInterest(p); sfx.click(); api.done('interest') }
  const queue = () => { if (!interest) return; setQueued(true); sfx.tick(); api.done('follow') }
  const convert = () => { if (!queued) return; setConverted(true); sfx.tick(); api.done('convert') }
  const reveal = () => { if (!converted) return; setCredit(true); api.done('credit') }

  useEffect(() => {
    api.register((id: string) => { if (id === 'scan') scan(); if (id === 'interest') pick(PRODUCTS[0]); if (id === 'follow') queue(); if (id === 'convert') convert(); if (id === 'credit') reveal() })
  })

  return (
    <>
      <div className="sim-field booth">
        <span className="chip y f-label">In the field · the AMI booth</span>
        <div className="booth-banner"><b>Asphalt Materials, Inc.</b><span>Building longer-lasting, safer roads</span></div>
        <div className="scanner" data-drop="slot">
          <div className={`scan-led ${scanned ? 'ok' : scanning ? 'busy' : ''}`} />
          <div className="scan-slot"><i className={scanning ? 'swipe' : ''} /></div>
          <div className="scan-screen">{scanned ? '✓ LEAD SAVED' : scanning ? 'READING…' : 'SWIPE BADGE'}</div>
        </div>
        {!scanned && !scanning && (
          <Draggable id="badge" className="badge-wrap" label="Conference badge: drag through the scanner" onDrop={(t) => { if (t === 'slot' || t === '__key') { scan(); return true } return false }}>
            <div className="lanyard" />
            <div className="badge">
              <div className="badge-top">COUNTY HIGHWAY CONFERENCE</div>
              <b>Dana Ortiz</b>
              <span>County Engineer</span>
              <span>Wabash Bend County Hwy Dept</span>
              <div className="badge-qr" />
              <em>ATTENDEE</em>
            </div>
          </Draggable>
        )}
        {!scanned && !scanning && <div className="big-hint">Drag the badge into the scanner ↓</div>}
      </div>
      <div className="sim-record">
        <SfPhone title={converted ? 'Opportunity' : 'Lead'}>
          {!scanned ? (
            <div className="sfcard" style={{ textAlign: 'center', color: '#747474', padding: '40px 10px' }}>Waiting for a badge…</div>
          ) : (
            <>
              {converted ? <SfHeader icon="O" color="#FF5D2D" kind="Opportunity" title="J-Band® joint trial · Wabash Bend" sub="Stage: Trial planned" /> : <SfHeader icon="L" color="#F88962" kind="Lead · Trade show" title="Dana Ortiz" sub="Wabash Bend County Hwy Dept" />}
              <div className="sfcard">
                <SfFields rows={[['Title', 'County Engineer', true], ['Source', 'Trade show', true], ['Interest', interest || '—', !!interest], ['Campaign', 'County Highway Conference', true]]} />
              </div>
              {!interest && <div className="sfcard"><h5>What did she ask about?</h5><div className="sfchips">{PRODUCTS.map((p) => <button key={p} className={`sfchip ${api.at('interest') ? 'hint' : ''}`} onClick={() => pick(p)}>{p}</button>)}</div></div>}
              {interest && !queued && <div className="sfcard"><h5>Follow-up draft</h5><p style={{ margin: '0 0 8px', fontSize: 12.5 }}>"Dana, thanks for stopping by. Here's the {interest} data sheet and the county case study we talked about…"</p><button className="sfbtn" onClick={queue}>Queue follow-up</button></div>}
              {queued && <Toast>Follow-up scheduled · tomorrow 8:00</Toast>}
              {queued && !converted && <button className="sfbtn" onClick={convert}>Convert</button>}
              {converted && (
                <div className="sfcard"><h5>Created</h5>
                  <SfFeed items={[{ icon: 'home', text: 'Account · Wabash Bend County Hwy Dept', tone: 'ok' }, { icon: 'user', text: 'Contact · Dana Ortiz · role: Decision-maker', tone: 'ok' }, { icon: 'spark', text: `Opportunity · ${interest} trial`, tone: 'ok' }]} />
                </div>
              )}
              {converted && !credit && <button className="sfbtn out" onClick={reveal}>See campaign influence</button>}
              {credit && (
                <div className="sfcard"><h5>County Highway Conference · influence</h5>
                  {[['Leads', 37, 100], ['Opportunities', 6, 40], ['Influenced pipeline', '$[ ]', 72]].map(([l, v, w]) => (
                    <div key={l as string} className="bar-row"><span>{l}</span><i><b style={{ width: `${w}%` }} /></i><em>{v}</em></div>
                  ))}
                  <div style={{ fontSize: 10.5, color: '#747474', marginTop: 4 }}>Illustrative. Pipeline value placeholder.</div>
                </div>
              )}
            </>
          )}
        </SfPhone>
      </div>
    </>
  )
}

export default function MM1({ onNext }: { onNext: () => void }) {
  return <MileShell n={1} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
