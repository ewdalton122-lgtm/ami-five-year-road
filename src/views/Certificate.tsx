import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store'
import { useCondition } from '../shell/progress'
import { asset } from '../shell/Shell'
import { CRACKS } from '../content/road'
import { celebrate } from '../lib/fx'
import { sfx } from '../ui/sound'
import { Icon } from '../ui/icons'
import '../styles/cert.css'

const TESTS = [
  { id: 'mm1', test: 'Booth-to-pipeline', method: 'Badge scan → lead → opportunity → campaign credit', route: '/mile/1' },
  { id: 'mm2', test: 'Voice visit log', method: 'Twenty-second dictation → matched fields → task', route: '/mile/2' },
  { id: 'mm3', test: 'Trial record completeness', method: 'Sample, cores, photos, lab sheet, 5-year check-ins', route: '/mile/3' },
  { id: 'mm4', test: 'Stall detection', method: '21 quiet days → next step → 7:00 summary', route: '/mile/4' },
  { id: 'mm5', test: 'Spec-in stage tracking', method: 'Trial → monitoring → review → specified → projects', route: '/mile/5' },
  { id: 'mm6', test: 'Complaint to account', method: 'ERP ticket → case → owner and tech lead alerted', route: '/mile/6' },
  { id: 'mm7', test: 'Rail role mapping', method: '412 contacts → buying roles → quote', route: '/mile/7' },
  { id: 'mm8', test: 'Leader view', method: 'Region and team dials → stalled deals → daily summary', route: '/mile/8' },
]

export default function Certificate() {
  const nav = useNavigate()
  const done = useStore((s) => s.done)
  const sealed = useStore((s) => s.sealed)
  const cond = useCondition()
  const passed = TESTS.filter((t) => done[t.id]).length
  const spec = passed === TESTS.length
  const nSealed = CRACKS.filter((c) => sealed[c.id]).length
  const fired = useRef(false)
  useEffect(() => { if (spec && !fired.current) { fired.current = true; setTimeout(() => { sfx.thud(); celebrate() }, 700) } }, [spec])
  const lot = `TS-26-${2027}-${String(passed).padStart(2, '0')}${String(nSealed).padStart(2, '0')}`
  return (
    <div className="cert-view view-pad">
      <div className="no-print">
        <div className="eyebrow">Shipped with every load</div>
        <h1>Certificate of Compliance</h1>
        <p className="lead">Terminals ship every load with a certificate that says it was tested and meets spec. Every hands-on moment on this site adds a passed test. Pass all eight mile markers to get it specified.</p>
      </div>
      <article className={`cert ${spec ? 'spec' : ''}`}>
        <header className="cert-h">
          <img src={asset('brand/ami-logo.png')} alt="Asphalt Materials, Inc." />
          <div><b>Certificate of Compliance</b><span>One shared record · Built to last</span></div>
          <img src={asset('brand/salesforce-logo.png')} alt="Salesforce" className="sf" />
        </header>
        <div className="cert-meta">
          <div><span>Customer</span><b>Asphalt Materials, Inc.</b></div>
          <div><span>Product</span><b>One shared customer record</b></div>
          <div><span>Lot</span><b>{lot}</b></div>
          <div><span>Condition index</span><b>{cond} / 100</b></div>
        </div>
        <table className="cert-t">
          <thead><tr><th>Test</th><th>Method</th><th>Result</th></tr></thead>
          <tbody>
            {TESTS.map((t) => (
              <tr key={t.id}>
                <td>{t.test}</td><td>{t.method}</td>
                <td>{done[t.id] ? <span className="res pass">PASS</span> : <button className="res pend no-print-btn" onClick={() => nav(t.route)}>Run test →</button>}</td>
              </tr>
            ))}
            <tr><td>Crack sealing</td><td>Knowledge leaks traced and sealed on the Five-Year Road</td><td><span className={`res ${nSealed === CRACKS.length ? 'pass' : 'part'}`}>{nSealed} / {CRACKS.length}</span></td></tr>
            <tr><td>Notebook recall</td><td>Owner change in year 3 with full history kept</td><td>{sealed.retire ? <span className="res pass">PASS</span> : <button className="res pend no-print-btn" onClick={() => nav('/road')}>Seal year 3 →</button>}</td></tr>
          </tbody>
        </table>
        <footer className="cert-f">
          <div className="sig"><i /> <span>Prepared by the Salesforce account team</span></div>
          <div className="sig"><i /> <span>Accepted for AMI</span></div>
          <div className="cert-fine">Illustrative demonstration. Tests reflect interactive scenarios with fictional data, not a product warranty.</div>
        </footer>
        <div className="cert-stamp" aria-hidden={!spec}>{spec ? 'SPECIFIED' : `${passed} OF 8`}</div>
      </article>
      <div className="cert-actions no-print">
        <button className="btn y" onClick={() => window.print()}><Icon n="print" s={16} /> Print or save as PDF</button>
        {!spec && <button className="btn" onClick={() => nav(TESTS.find((t) => !done[t.id])!.route)}>Next test <Icon n="arrow" s={16} /></button>}
        <button className="btn ghost" onClick={() => nav('/scale-house')}><Icon n="lock" s={16} /> The Scale House</button>
      </div>
    </div>
  )
}
