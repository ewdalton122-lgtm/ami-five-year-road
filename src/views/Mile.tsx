import { Suspense } from 'react'
import { lazyRetry as lazy } from '../lib/lazy'
import { Link, useNavigate } from 'react-router-dom'
import { MILES } from '../content/miles'
import { useStore } from '../store'
import { Icon } from '../ui/icons'
import '../styles/sim.css'
import '../styles/tools.css'

const SIMS = [
  lazy(() => import('../demos/mm1')), lazy(() => import('../demos/mm2')), lazy(() => import('../demos/mm3')), lazy(() => import('../demos/mm4')),
  lazy(() => import('../demos/mm5')), lazy(() => import('../demos/mm6')), lazy(() => import('../demos/mm7')), lazy(() => import('../demos/mm8')),
]

export default function Mile({ n }: { n: number }) {
  const nav = useNavigate()
  const done = useStore((s) => s.done)
  const m = MILES[n - 1]
  const Sim = SIMS[n - 1]
  const next = () => nav(n < 8 ? `/mile/${n + 1}` : '/certificate')
  return (
    <div className="mile-view">
      <header className="mile-head">
        <div className="mm-big" aria-hidden="true"><small>MILE</small><b>{n}</b></div>
        <div className="mile-title">
          <div className="eyebrow">{m.year} · {m.tool}</div>
          <h2>{m.title}</h2>
          <p>{m.moment}</p>
        </div>
        <nav className="mile-nav" aria-label="Mile markers">
          {MILES.map((x) => (
            <Link key={x.n} to={`/mile/${x.n}`} className={`${x.n === n ? 'on' : ''} ${done['mm' + x.n] ? 'ok' : ''}`} aria-label={`Mile ${x.n}: ${x.title}`} title={x.title}>
              {done['mm' + x.n] ? <Icon n="check" s={14} w={3} /> : x.n}
            </Link>
          ))}
        </nav>
      </header>
      <Suspense fallback={<div className="muted">Loading the mile…</div>}>
        <Sim onNext={next} />
      </Suspense>
    </div>
  )
}
