import { useEffect, useState } from 'react'
import { MileShell, Draggable, type Beat } from './engine'
import { SfWindow, SfHeader, SfPath, SfFields, SfFeed, Toast } from './sf'
import { sfx, buzz } from '../ui/sound'
import { burst } from '../lib/fx'

const beats: Beat[] = [
  { id: 'ship', title: 'Ship the sample', body: 'The county asked for a trial. The sample request lives on the account, so everyone can see it moving.', do: 'Tap "Ship sample" on the trial record.', check: 'Sample request shipped' },
  { id: 'evidence', title: 'Put the evidence on the record', body: 'Cores, photos and lab results stop living in three inboxes. Drag them in from the job site.', do: 'Drag the core, the photo and the lab sheet into Files.', check: 'Cores, photos, lab results attached' },
  { id: 'monitor', title: 'Plan five years of watching', body: 'Trials earn a spec over years. Set the monitoring period and the check-ins draw themselves: every spring and every fall.', do: 'Slide monitoring to 5 years.', check: '10 check-ins scheduled' },
  { id: 'share', title: 'Bring research in', body: 'The researcher who designed the trial joins the account team, so sales and research see the same results and stop doubling up on the county.', do: 'Switch on "Research on the account team".', check: 'Research and sales aligned' },
]
const pass = { goal: 'One trial record that will still be complete in year five.', ask: 'Sample requests, trial results and documents tied to the account, with long-term monitoring.' }
const ITEMS = [
  { id: 'core', label: 'Core sample', file: 'Core_TS26_jointL.jpg' },
  { id: 'photo', label: 'Site photo', file: 'CR1956_joint_install.jpg' },
  { id: 'lab', label: 'Lab sheet', file: 'Density_results_TS26.pdf' },
]

function Sim({ api }: { api: any }) {
  const [shipped, setShipped] = useState(false)
  const [files, setFiles] = useState<string[]>([])
  const [years, setYears] = useState(1)
  const [shared, setShared] = useState(false)
  const allIn = files.length === ITEMS.length

  const ship = () => { if (shipped) return; setShipped(true); sfx.tick(); api.done('ship') }
  const drop = (id: string) => {
    if (!shipped || files.includes(id)) return false
    const next = [...files, id]; setFiles(next); sfx.thud(); buzz(15)
    burst(document.querySelector('.files-drop') as Element, undefined, 12)
    if (next.length === ITEMS.length) setTimeout(() => api.done('evidence'), 300)
    return true
  }
  const setY = (v: number) => { if (!allIn) return; setYears(v); if (v >= 5) { sfx.tick(); api.done('monitor') } }
  const share = () => { if (years < 5) return; setShared(true); api.done('share') }

  useEffect(() => { api.register((id: string) => { if (id === 'ship') ship(); if (id === 'evidence') { setFiles(ITEMS.map((i) => i.id)); sfx.thud(); setTimeout(() => api.done('evidence'), 300) } if (id === 'monitor') { let v = years; const t = setInterval(() => { v++; setYears(v); if (v >= 5) { clearInterval(t); api.done('monitor') } }, 180) } if (id === 'share') share() }) })

  const stage = !shipped ? 0 : !allIn ? 1 : years < 5 ? 2 : 3
  return (
    <>
      <div className="sim-field trial">
        <span className="chip y f-label">In the field · Test Section 26</span>
        <div className="trial-road">
          <div className="tr-lane" /><div className="tr-jband" /><div className="tr-center" /><div className="tr-lane b" />
          <div className="tr-label">J-Band® under the centerline joint</div>
          <div className="tr-core-hole" />
        </div>
        <div className="trial-items">
          {ITEMS.map((it) => !files.includes(it.id) && (
            <Draggable key={it.id} id={it.id} disabled={!shipped} className={`ti ti-${it.id}`} label={`${it.label}: drag into Files`} onDrop={(t) => (t === 'files' || t === '__key') ? drop(it.id) : false}>
              {it.id === 'core' && <div className="core-mini"><i /><i /><i /><i /></div>}
              {it.id === 'photo' && <div className="polaroid"><div className="pic" /><span>CR 1956 · May</span></div>}
              {it.id === 'lab' && <div className="labsheet"><b>DENSITY · TS-26</b><i /><i /><i /><i /><em>PASS</em></div>}
              <span className="ti-l">{it.label}</span>
            </Draggable>
          ))}
        </div>
        {shipped && !allIn && <div className="big-hint">Drag each item into Files on the record →</div>}
        {!shipped && <div className="big-hint">Ship the sample first (on the record) →</div>}
      </div>
      <div className="sim-record">
        <SfWindow title="Trial TS-26">
          <SfHeader icon="T" color="#3BA755" kind="Field trial" title="TS-26 · J-Band® · County Road 1956" sub="Wabash Bend County Hwy Dept · Owner: Walt R." />
          <div className="sfcard"><SfPath stages={['Requested', 'Shipped', 'Evidence', 'Monitoring', 'Shared']} at={stage + (shared ? 1 : 0)} /></div>
          <div className="sfcard">
            <SfFields rows={[['Sample request', shipped ? 'Shipped · 2 pallets' : 'Approved · not shipped', shipped], ['Install date', 'May 14, 2027'], ['Monitoring', `${years} year${years > 1 ? 's' : ''}`, years >= 5], ['Spec target', 'County spec · longitudinal joints']]} />
            {!shipped && <button className="sfbtn" style={{ marginTop: 8 }} onClick={ship}>Ship sample</button>}
          </div>
          <div className={`sfcard files-drop ${shipped && !allIn ? 'drop-hot' : ''}`} data-drop="files">
            <h5>Files ({files.length})</h5>
            {files.length === 0 ? <div style={{ color: '#747474', fontSize: 12.5 }}>Drop cores, photos and lab results here</div> :
              <SfFeed items={files.map((f) => ({ icon: 'core', text: ITEMS.find((i) => i.id === f)!.file, when: 'Added from the field · visible to research', tone: 'ok' as const }))} />}
          </div>
          {allIn && (
            <div className="sfcard">
              <h5>Monitoring period</h5>
              <input type="range" min={1} max={5} value={years} onChange={(e) => setY(+e.target.value)} className="sf-range" aria-label="Monitoring years" />
              <div className="checkins">{Array.from({ length: years * 2 }).map((_, k) => <span key={k} title={`${k % 2 ? 'Fall' : 'Spring'} ${2027 + Math.floor((k + 1) / 2)}`}>{k % 2 ? 'F' : 'S'}{String(27 + Math.floor((k + 1) / 2)).slice(-2)}</span>)}</div>
            </div>
          )}
          {years >= 5 && (
            <div className="sfcard">
              <label className="sf-toggle"><input type="checkbox" checked={shared} onChange={share} /> <span /> Research on the account team</label>
              {shared && <SfFeed items={[{ icon: 'user', text: 'Priya Raman · Research · added to account team', tone: 'ok' }, { icon: 'bolt', text: 'Research and sales now see one trial timeline', when: 'No more parallel calls to the county' }]} />}
            </div>
          )}
          {shared && <Toast>10 check-ins scheduled through fall 2031</Toast>}
        </SfWindow>
      </div>
    </>
  )
}

export default function MM3({ onNext }: { onNext: () => void }) {
  return <MileShell n={3} beats={beats} pass={pass} onNext={onNext}>{(api) => <Sim api={api} />}</MileShell>
}
