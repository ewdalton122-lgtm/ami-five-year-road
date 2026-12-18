import { useMemo, useState } from 'react'
import { geoAlbersUsa, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import states from 'us-atlas/states-10m.json'
import { complete } from '../shell/progress'
import { sfx, buzz } from '../ui/sound'
import { Icon } from '../ui/icons'
import '../styles/network.css'

const SIX = new Set(['18', '17', '39', '21', '19', '55'])
const NEAR = new Set(['26', '27', '29', '47', '42', '54', '20', '31', '46', '38', '05', '01', '28', '13', '37', '51', '24', '10', '36'])
const ABBR: Record<string, string> = { '18': 'IN', '17': 'IL', '39': 'OH', '21': 'KY', '19': 'IA', '55': 'WI' }
const LOCS: [string, number, number, boolean?][] = [
  ['Indianapolis, IN (HQ)', 39.87, -86.25, true], ['Laketon, IN', 40.97, -85.84], ['Marietta, OH', 39.42, -81.45], ['Oregon, OH', 41.64, -83.49], ['Rayland, OH', 40.22, -80.69],
  ['Elizabethtown, KY', 37.69, -85.86], ['Urbana, IL', 40.11, -88.21], ['Utica, IL', 41.34, -89.01], ['Lawrenceville, IL', 38.73, -87.68], ['St. Elmo, IL', 39.03, -88.85],
  ['Benton, IL', 38.0, -88.92], ['Tama, IA', 41.97, -92.58], ['Des Moines, IA', 41.59, -93.63], ['Portage, WI', 43.54, -89.46], ['Abbotsford, WI', 44.95, -90.32], ['Eau Claire, WI', 44.81, -91.5],
]
const W = 900, H = 640
const PEOPLE = [
  { id: 'rep', label: 'Specialty rep', dx: -230, dy: -150 },
  { id: 'am', label: 'Area manager', dx: 230, dy: -150 },
  { id: 'res', label: 'Research', dx: -260, dy: 80 },
  { id: 'tech', label: 'Technical director', dx: 250, dy: 90 },
  { id: 'mkt', label: 'Marketing', dx: 0, dy: 190 },
]

export default function Network() {
  const [one, setOne] = useState(false)
  const [hover, setHover] = useState<string | null>(null)
  const geo = useMemo(() => {
    const all = (feature(states as any, (states as any).objects.states) as any).features as any[]
    const six = all.filter((f) => SIX.has(f.id))
    const proj = geoAlbersUsa().fitExtent([[30, 20], [W - 30, H - 20]], { type: 'FeatureCollection', features: six } as any)
    const path = geoPath(proj)
    return { all, six, proj, path }
  }, [])
  const hub = geo.proj([-86.4, 40.2])! // the state DOT materials engineer (fictional), placed centrally
  const flip = () => {
    const v = !one; setOne(v); sfx.clunk(); buzz(40)
    if (v) complete('network', document.querySelector('.big-toggle'))
  }
  return (
    <div className="net-view view-pad">
      <div className="eyebrow">Six states · one record</div>
      <h1>Who's calling the engineer?</h1>
      <p className="lead">AMI works across six Midwest states with plants, terminals, sales, research and marketing. When each person keeps their own notes, the same state engineer hears from five of them, and none of them know it.</p>
      <div className="net-grid">
        <div className="net-map">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of six states. ${one ? 'One coordinated account team.' : 'Five AMI people calling the same engineer separately.'}`}>
            <defs><filter id="glow"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
            {geo.all.filter((f) => NEAR.has(f.id)).map((f) => <path key={f.id} d={geo.path(f)!} className="st-near" />)}
            {geo.six.map((f) => <path key={f.id} d={geo.path(f)!} className="st-six" />)}
            {geo.six.map((f) => { const c = geo.path.centroid(f); return <text key={'t' + f.id} x={c[0]} y={c[1]} className="st-lbl">{ABBR[f.id]}</text> })}
            {LOCS.map(([n, la, lo, hq]) => { const p = geo.proj([lo, la]); if (!p) return null; return (
              <g key={n} transform={`translate(${p[0]} ${p[1]})`} className="pin" onPointerEnter={() => setHover(n)} onPointerLeave={() => setHover(null)} tabIndex={0} onFocus={() => setHover(n)} onBlur={() => setHover(null)}>
                {hq ? <rect x="-7" y="-7" width="14" height="14" fill="#FFC423" stroke="#1B1D1F" strokeWidth="2" transform="rotate(45)" /> : <circle r="5.5" fill="#FFC423" stroke="#1B1D1F" strokeWidth="2" />}
                {hover === n && <g><rect x="10" y="-26" width={n.length * 7.4 + 14} height="22" rx="4" fill="#111" stroke="#FFC423" /><text x="17" y="-11" className="pin-lbl">{n}</text></g>}
              </g>) })}
            {/* calls */}
            {PEOPLE.map((p, k) => {
              const x = hub[0] + p.dx, y = hub[1] + p.dy
              const team = [hub[0], hub[1] + 0]
              return (
                <g key={p.id}>
                  {!one ? (
                    <path d={`M${x} ${y} Q ${(x + hub[0]) / 2 + (k % 2 ? 40 : -40)} ${(y + hub[1]) / 2 - 30} ${hub[0]} ${hub[1]}`} className="call" style={{ animationDelay: `${k * .35}s` }} />
                  ) : (
                    <path d={`M${x} ${y} L ${hub[0] - 0} ${hub[1] + 0}`} className="team-line" />
                  )}
                  <g transform={`translate(${x} ${y})`}>
                    <circle r="22" className={`person ${one ? 'on' : ''}`} />
                    <path d="M0 -8a6 6 0 1 1 0.01 0M-10 12a10 10 0 0 1 20 0" fill="none" stroke="#fff" strokeWidth="2.4" transform="translate(0 -2)" />
                    <text y="38" className="p-lbl">{p.label}</text>
                  </g>
                </g>
              )
            })}
            {!one && [0, 1, 2].map((k) => <circle key={k} cx={hub[0]} cy={hub[1]} r="30" className="clash" style={{ animationDelay: `${k * .6}s` }} />)}
            <g transform={`translate(${hub[0]} ${hub[1]})`}>
              {one && <rect x="-86" y="-58" width="172" height="34" rx="8" className="team-box" />}
              {one && <text y="-36" className="team-lbl">Account team · one owner</text>}
              <circle r="26" className={`engineer ${one ? 'calm' : ''}`} />
              <text y="5" className="eng-ic">DOT</text>
              <text y="46" className="p-lbl strong">State materials engineer</text>
            </g>
          </svg>
          <div className="net-note tag-src">Pins: selected AMI-family locations named on AMI's public website. Not a complete list. People and calls are illustrative.</div>
        </div>
        <aside className="net-side">
          <button className={`big-toggle ${one ? 'on' : ''}`} onClick={flip} role="switch" aria-checked={one} aria-label="Switch from separate notebooks to one record">
            <span className="bt-lbl l">TODAY</span>
            <span className="bt-track"><span className="bt-lever" /></span>
            <span className="bt-lbl r">ONE RECORD</span>
          </button>
          {!one && <p className="muted" style={{ textAlign: 'center', marginTop: 6 }}>Flip the switch</p>}
          <div className="net-stats">
            {(one ? [['1', 'named owner'], ['5', 'people on the account team'], ['1', 'timeline every call lands in'], ['0', 'surprise calls']] : [['5', 'AMI people calling'], ['9', 'calls this month (illustrative)'], ['0', 'shared notes'], ['?', 'who owns the relationship']]).map(([n, l]) => (
              <div key={l} className={one ? 'ok' : 'bad'}><b>{n}</b><span>{l}</span></div>
            ))}
          </div>
          <div className="net-copy">
            {one ? (
              <><h3>Everyone sees the same timeline</h3><p>Sales, research, the area manager, the technical director and marketing are all on the account team. Before anyone calls, they see the last conversation, the open trial and the next step. One person owns the relationship.</p></>
            ) : (
              <><h3>Five people, five notebooks, one engineer</h3><p>Research checks on a trial. Sales asks about the spec. Marketing sends an invitation. The technical director follows up on a complaint. Each is reasonable, but the engineer gets four calls in a week from one company.</p></>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
