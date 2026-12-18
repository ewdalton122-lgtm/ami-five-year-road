import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUI } from '../store'
import { unlock, lock, autoUnlock } from '../gated/loader'
import { asset } from '../shell/Shell'
import { sfx, buzz } from '../ui/sound'
import { burst } from '../lib/fx'
import { Icon } from '../ui/icons'
import '../styles/scale.css'

const FN: Record<string, string> = { N: 'Native', C: 'Configurable', A: 'Add-on', X: 'Custom', T: 'To confirm' }
const TABS: [string, string][] = [['heard', 'What we heard'], ['weigh', 'Weigh-in'], ['areas', 'Six areas'], ['systems', 'Systems'], ['trust', 'Trust'], ['haul', 'The haul'], ['money', 'Value & pricing'], ['next', 'Dates & team']]
const $f = (n: number) => '$' + Math.round(n).toLocaleString()

function Locked() {
  const [v, setV] = useState('')
  const [bad, setBad] = useState(false)
  const [busy, setBusy] = useState(false)
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (!v) return
    setBusy(true); const ok = await unlock(v.trim()); setBusy(false)
    if (ok) { sfx.pass(); buzz([20, 40, 20]); burst(document.querySelector('.sh-window') as Element, undefined, 40) } else { setBad(true); sfx.alarm(); buzz([80]); setTimeout(() => setBad(false), 700) }
  }
  return (
    <div className="sh-lock view-pad">
      <div className="eyebrow">Evaluators only</div>
      <h1>The Scale House</h1>
      <p className="lead">At every terminal, the scale house is where loads get weighed and the paperwork lives. This is where the evaluation gets weighed: every requirement, the security gates, the haul and the numbers.</p>
      <div className="sh-scene">
        <svg viewBox="0 0 600 300" className="sh-art" aria-hidden="true">
          <rect x="0" y="230" width="600" height="70" fill="#2b2e31" />
          <rect x="40" y="246" width="520" height="22" fill="#5c646b" stroke="#1b1d1f" strokeWidth="3" />
          <text x="300" y="262" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="800" fontSize="14" fill="#FFC423" letterSpacing="4">AMI TRUCK SCALE</text>
          <rect x="190" y="70" width="220" height="160" fill="#46586A" stroke="#1b1d1f" strokeWidth="3" />
          <path d="M175 72 L300 26 L425 72 Z" fill="#323E49" stroke="#1b1d1f" strokeWidth="3" />
          <rect x="190" y="88" width="220" height="12" fill="#FFC423" />
          <text x="300" y="98" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="800" fontSize="11" fill="#1b1d1f" letterSpacing="3">SCALE HOUSE</text>
          <rect x="330" y="150" width="50" height="80" fill="#2a2d30" />
        </svg>
        <form className={`sh-window ${bad ? 'shake' : ''}`} onSubmit={go}>
          <div className="sh-ticket">
            <div className="tk-h">WEIGH TICKET</div>
            <label htmlFor="pass">Passcode</label>
            <input id="pass" type="password" autoComplete="off" value={v} onChange={(e) => setV(e.target.value)} placeholder="••••••••" />
            <button className="btn y" disabled={busy}>{busy ? 'Weighing…' : 'Weigh in'} <Icon n="arrow" s={16} /></button>
            {bad && <div className="sh-bad">That ticket didn't match. Check with your Salesforce account team.</div>}
          </div>
        </form>
      </div>
      <p className="muted sh-fine"><Icon n="lock" s={14} /> This layer is encrypted (AES-256) and decrypted only in your browser. Without the passcode it can't be read, even by viewing the site's files. Confidential to Asphalt Materials, Inc.</p>
    </div>
  )
}

function Heard({ g }: { g: any }) {
  return (
    <div className="sh-sec">
      <div className="quote-grid">{g.heard.quotes.map((q: any) => <figure key={q.q} className="quote"><blockquote>“{q.q}”</blockquote><figcaption>{q.theme}</figcaption></figure>)}</div>
      <p className="tag-src">{g.heard.source}</p>
      <div className="two-col">
        <div className="card-d"><h3>Pain points in the RFP</h3><ul className="ticks">{g.heard.pains.map((p: string) => <li key={p}>{p}</li>)}</ul></div>
        <div className="card-d"><h3>Design principles AMI set</h3><ul className="ticks y">{g.heard.principles.map((p: string) => <li key={p}>{p}</li>)}</ul></div>
      </div>
      <p className="muted">{g.heard.scope}</p>
    </div>
  )
}

function Weigh({ g }: { g: any }) {
  const [area, setArea] = useState('')
  const [fit, setFit] = useState('')
  const [pick, setPick] = useState<string | null>(null)
  const rows = g.reqs.filter((r: any) => (!area || r.area === area) && (!fit || r.fit === fit))
  const c = (k: string) => rows.filter((r: any) => r.fit === k).length
  const pct = rows.length ? Math.round((c('N') + c('C')) / rows.length * 100) : 0
  useEffect(() => { sfx.thud() }, [area, fit])
  return (
    <div className="sh-sec">
      <div className="scale-wrap">
        <svg viewBox="0 0 760 250" className="scale-svg" role="img" aria-label={`${rows.length} requirements on the scale, ${pct}% native or configurable`}>
          <rect x="20" y="214" width="720" height="22" fill="#5c646b" stroke="#111" strokeWidth="3" />
          <rect x="0" y="236" width="760" height="14" fill="#2b2e31" />
          {/* truck */}
          <rect x="70" y="160" width="470" height="18" fill="#3a3f44" stroke="#111" strokeWidth="2" />
          <path d="M545 110 h70 l40 38 v30 h-110z" fill="#FFC423" stroke="#111" strokeWidth="3" />
          <path d="M560 120 h46 l26 26 h-72z" fill="#9CC3DA" stroke="#111" strokeWidth="2" />
          {[110, 160, 470, 600].map((x) => <g key={x}><circle cx={x} cy="196" r="18" fill="#111" /><circle cx={x} cy="196" r="8" fill="#8a9096" /></g>)}
          {rows.map((r: any, k: number) => { const col = k % 13, row = Math.floor(k / 13); return (
            <g key={r.id + area + fit} className={`blk f-${r.fit} ${pick === r.id ? 'on' : ''}`} style={{ animationDelay: `${k * 18}ms` }} onClick={() => { setPick(r.id); document.getElementById('row-' + r.id)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }}>
              <rect x={76 + col * 35.5} y={128 - row * 30} width="33" height="28" rx="3" />
              <text x={92.5 + col * 35.5} y={146 - row * 30}>{r.id}</text>
            </g>) })}
        </svg>
        <div className="readout">
          <div className="ro-l">NATIVE + CONFIGURABLE</div>
          <div className="ro-n">{pct}<small>%</small></div>
          <div className="ro-s">{rows.length} rows · {c('A')} add-on · {c('X')} custom · {c('T')} to confirm</div>
        </div>
      </div>
      <div className="sh-filters">
        <label>Area <select value={area} onChange={(e) => setArea(e.target.value)}><option value="">All</option>{Object.entries(g.areaNames).map(([k, v]) => <option key={k} value={k}>{v as string}</option>)}</select></label>
        <label>Fit <select value={fit} onChange={(e) => setFit(e.target.value)}><option value="">All</option>{Object.entries(FN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
        <button className="btn small ghost" onClick={() => { setArea(''); setFit(''); setPick(null) }}>Reset</button>
        <span className="tag-src">Fit labels proposed, pending product validation</span>
      </div>
      <div className="tw"><table className="mx">
        <thead><tr><th>ID</th><th>Requirement (AMI's terms)</th><th>Fit</th><th>How</th></tr></thead>
        <tbody>{rows.map((r: any) => <tr key={r.id} id={'row-' + r.id} className={pick === r.id ? 'on' : ''} onClick={() => setPick(r.id)}><td>{r.id}</td><td>{r.text}</td><td><span className={`fitp f-${r.fit}`}>{FN[r.fit]}</span></td><td>{r.how}</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}

function Areas({ g }: { g: any }) {
  const nav = useNavigate()
  return (
    <div className="sh-sec area-grid">
      {g.areas.map((a: any) => (
        <div key={a.id} className="card-d area">
          <span className="chip sf">{g.areaNames[a.id]}</span>
          <h3>{a.h}</h3><b>{a.s}</b>
          <ul className="ticks">{a.b.map((x: string) => <li key={x}>{x}</li>)}</ul>
          <details><summary>What the RFP asked</summary><ul>{g.reqs.filter((r: any) => r.area === a.id).map((r: any) => <li key={r.id}>{r.text} <span className={`fitp f-${r.fit}`}>{FN[r.fit]}</span></li>)}</ul></details>
          <button className="btn small" onClick={() => nav('/mile/' + a.mile)}>See it at Mile {a.mile} <Icon n="arrow" s={14} /></button>
        </div>
      ))}
    </div>
  )
}

function Systems({ g }: { g: any }) {
  const nav = useNavigate()
  const [sel, setSel] = useState(0)
  const n = g.integrations[sel]
  const W = 760, H = 380, cx = W / 2, cy = H / 2
  return (
    <div className="sh-sec">
      <div className="sys">
        <svg viewBox={`0 0 ${W} ${H}`} className="sys-svg" role="img" aria-label="Integration map">
          {g.integrations.map((x: any, k: number) => { const a = (k / g.integrations.length) * Math.PI * 2 - Math.PI / 2, px = cx + Math.cos(a) * 285, py = cy + Math.sin(a) * 140; return (
            <g key={x.name} className={`sys-n ${sel === k ? 'on' : ''}`} onClick={() => setSel(k)} onPointerEnter={() => setSel(k)} tabIndex={0} onFocus={() => setSel(k)}>
              <line x1={cx} y1={cy} x2={px} y2={py} className="sys-l" />
              <rect x={px - 72} y={py - 20} width="144" height="40" rx="8" /><text x={px} y={py + 5}>{x.name}</text>
            </g>) })}
          <rect x={cx - 90} y={cy - 36} width="180" height="72" rx="14" className="sys-hub" />
          <text x={cx} y={cy - 4} className="sys-hub-t">Salesforce</text><text x={cx} y={cy + 16} className="sys-hub-s">Sales + Service · one record</text>
        </svg>
        <div className="card-d sys-tip" aria-live="polite"><h3>{n.name}</h3><p><b>Method:</b> {n.method}</p><p><b>Direction:</b> {n.dir}</p><p><b>Effort:</b> {n.effort} <span className="illus">proposed, not scoped</span></p></div>
      </div>
      <p className="muted">Unlocking the Scale House also names these systems on the public core sample. <button className="btn small ghost" onClick={() => nav('/core')}>Open the core sample <Icon n="arrow" s={14} /></button></p>
    </div>
  )
}

function Trust({ g }: { g: any }) {
  const sec = g.reqs.filter((r: any) => r.area === 'SEC')
  const gates = sec.filter((r: any) => /^S[12]$/.test(r.id))
  return (
    <div className="sh-sec">
      <h3 className="sh-h">Pass/fail gates first</h3>
      <div className="gate-row">{gates.map((r: any) => <div key={r.id} className="gate"><div className="gate-arm" /><div><span className="pass-pill">PASS*</span><b>{r.text}</b><small>*Pending final validation. Evidence: [PLACEHOLDER: link to report / trust documentation]</small></div></div>)}</div>
      <h3 className="sh-h">Scored and infrastructure items</h3>
      <div className="trust-grid">{sec.filter((r: any) => !/^S[12]$/.test(r.id)).map((r: any) => <div key={r.id} className="card-d tr"><span className={`fitp f-${r.fit}`}>{FN[r.fit]}</span><b>{r.text}</b><small>{r.how}</small></div>)}</div>
    </div>
  )
}

function Haul({ g }: { g: any }) {
  const im = g.implementation
  const max = Math.max(...im.migration.map((m: any) => m[1]))
  return (
    <div className="sh-sec">
      <h3 className="sh-h">Live without adding headcount <span className="illus">durations illustrative, set at kickoff</span></h3>
      <div className="phase-road">{im.phases.map(([a, b]: string[], k: number) => <div key={a} className="phase" style={{ animationDelay: `${k * 120}ms` }}><b>{a}</b><small>{b}</small></div>)}</div>
      <h3 className="sh-h">The haul: data to migrate (from the RFP)</h3>
      <div className="tankers">{im.migration.map(([name, n]: [string, number]) => (
        <div key={name} className="tanker"><div className="tank" style={{ width: `${30 + n / max * 70}%` }}><span>{n.toLocaleString()}</span></div><div className="cab" /><em>{name}</em></div>
      ))}</div>
      <div className="two-col">
        <div className="card-d"><h3>AMI</h3><p>{im.ami}</p></div>
        <div className="card-d"><h3>Salesforce + partner</h3><p>{im.sf}</p></div>
      </div>
      <div className="card-d warn"><h3>Watch-out</h3><p>{im.watch}</p></div>
    </div>
  )
}

function Money({ g }: { g: any }) {
  const P = g.pricing, V = g.value
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(P.skus.map((s: any) => [s[0], s[3]])))
  const [price, setPrice] = useState<Record<string, number>>(Object.fromEntries(P.skus.map((s: any) => [s[0], s[2]])))
  const [d, setD] = useState({ ...P.defaults, impOn: true })
  const [vv, setVv] = useState<Record<string, number>>(Object.fromEntries(V.sliders.map((s: any) => [s[0], s[4]])))
  const calc = (x: boolean) => {
    let pu = 0; P.skus.forEach((s: any) => { if (on[s[0]]) pu += price[s[0]] * 12 }); pu *= 1 - d.discount / 100
    const r: number[] = []
    for (let y = 1; y <= 5; y++) { const f = y > d.term ? Math.pow(1 + d.uplift / 100, y - d.term) : 1; const u = d.users + (x && y >= d.expYear ? 25 : 0); r.push(u * pu * f + (y === 1 && d.impOn ? d.impl : 0)) }
    return r
  }
  const a = calc(false), b = calc(true), mx = Math.max(...b, 1)
  const tco = a.reduce((p, c) => p + c, 0)
  const hv = vv.vu * vv.vh * 46 * vv.vr
  const covered = g.reqs.filter((r: any) => on[r.sku]).length
  return (
    <div className="sh-sec two-col">
      <div className="card-d">
        <h3>Value explorer</h3><p className="illus">{V.note}</p>
        {V.sliders.map(([id, l, lo, hi, , st]: any) => <label key={id} className="sl"><span>{l} <b>{vv[id]}</b></span><input type="range" min={lo} max={hi} step={st} value={vv[id]} onChange={(e) => setVv({ ...vv, [id]: +e.target.value })} /></label>)}
        <div className="big-n">{$f(hv)} <small>a year (est.)</small></div>
        <p className="muted">Hours back: {(vv.vu * vv.vh * 46).toLocaleString()} a year. Quotes out {vv.vq} days sooner on {vv.vd} deals a year. 5-year value ≈ {$f(hv * 5)} vs 5-year TCO {$f(tco)} (illustrative).</p>
      </div>
      <div className="card-d">
        <h3>Pricing configurator</h3><p className="illus">{P.note}</p>
        {P.skus.map(([k, n, , , note]: any) => (
          <div key={k} className="sku"><input type="checkbox" checked={on[k]} onChange={(e) => setOn({ ...on, [k]: e.target.checked })} aria-label={n} /><span><b>{n}</b><small>{note}</small></span><input type="number" min={0} value={price[k]} onChange={(e) => setPrice({ ...price, [k]: +e.target.value })} aria-label={`${n} $/user/month`} /></div>
        ))}
        <label className="sl"><span>Users <b>{d.users}</b></span><input type="range" min={12} max={37} value={d.users} onChange={(e) => setD({ ...d, users: +e.target.value })} /></label>
        <label className="sl"><span>Term (years) <b>{d.term}</b></span><input type="range" min={1} max={5} value={d.term} onChange={(e) => setD({ ...d, term: +e.target.value })} /></label>
        <div className="sku"><input type="checkbox" checked={d.impOn} onChange={(e) => setD({ ...d, impOn: e.target.checked })} aria-label="Implementation" /><span><b>Implementation (one-time)</b></span><input type="number" value={d.impl} onChange={(e) => setD({ ...d, impl: +e.target.value })} aria-label="Implementation price" /></div>
        <div className="kv"><span>Discount %</span><input type="number" value={d.discount} min={0} max={90} onChange={(e) => setD({ ...d, discount: +e.target.value })} /><span>Renewal uplift %/yr</span><input type="number" value={d.uplift} onChange={(e) => setD({ ...d, uplift: +e.target.value })} /><span>+25 starts in year</span><input type="number" value={d.expYear} min={1} max={5} onChange={(e) => setD({ ...d, expYear: +e.target.value })} /></div>
        <div className="tco"><div><span>5-yr TCO · current users</span><b>{$f(tco)}</b></div><div><span>With +25 expansion</span><b>{$f(b.reduce((p, c) => p + c, 0))}</b></div></div>
        {a.map((v, i) => <div key={i} className="bar-row d"><span>Year {i + 1}</span><i><b style={{ width: `${v / mx * 100}%` }} /></i><em>{$f(v)}</em></div>)}
        <p className="muted" style={{ fontSize: 13 }}>{covered} of {g.reqs.length} RFP rows covered by this selection.</p>
      </div>
    </div>
  )
}

function Next({ g }: { g: any }) {
  return (
    <div className="sh-sec">
      <div className="dates">{g.dates.map(([d, l]: string[]) => <div key={d} className={`date ${/Feb 5|Mar 1|Jan 14/.test(d) ? 'key' : ''}`}><b>{d}</b><span>{l}</span></div>)}</div>
      <div className="two-col">
        <div className="card-d"><h3>AMI and THG contacts</h3>{g.people.ami.map(([n, t, r]: string[]) => <div key={n} className="person-r"><b>{n}</b><span>{t}</span><small>{r}</small></div>)}</div>
        <div className="card-d"><h3>Salesforce team</h3><div className="team">{g.people.sf.map(([n, r, img]: string[]) => <div key={n} className="tm">{img ? <img src={asset(img)} alt="" /> : <span className="tm-i">{n.split(' ').map((x) => x[0]).join('')}</span>}<b>{n}</b><small>{r}</small></div>)}</div></div>
      </div>
      <div className="two-col">
        <div className="card-d"><h3>Expected demo scenarios</h3><p className="muted" style={{ marginTop: 0 }}>Our prediction; actual scenarios arrive Jan 22. Each maps to a mile marker.</p><ol>{g.scenarios.map((s: string) => <li key={s}>{s}</li>)}</ol></div>
        <div className="card-d"><h3>How AMI will score</h3><ul className="ticks">{g.scoring.map((s: string) => <li key={s}>{s}</li>)}</ul><p className="muted">{g.refs}</p></div>
      </div>
      <button className="btn y" onClick={() => alert('Placeholder: link to demo booking')}>Book the demo (Feb 8–19) <Icon n="arrow" s={16} /></button>
    </div>
  )
}

export default function ScaleHouse() {
  const g = useUI((s) => s.gated)
  const [tab, setTab] = useState('heard')
  useEffect(() => { autoUnlock() }, [])
  const body = useMemo(() => {
    if (!g) return null
    return { heard: <Heard g={g} />, weigh: <Weigh g={g} />, areas: <Areas g={g} />, systems: <Systems g={g} />, trust: <Trust g={g} />, haul: <Haul g={g} />, money: <Money g={g} />, next: <Next g={g} /> }[tab]
  }, [g, tab])
  if (!g) return <Locked />
  return (
    <div className="sh view-pad">
      <div className="sh-top">
        <div><div className="eyebrow">The Scale House · RFP response companion</div><h1>Weighed against AMI's RFP</h1></div>
        <button className="btn small ghost" onClick={() => lock()}><Icon n="lock" s={14} /> Lock</button>
      </div>
      <p className="tag-src sh-label">{g.label}</p>
      <nav className="sh-tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); sfx.click() }}>{l}</button>)}</nav>
      {body}
    </div>
  )
}
