import { Suspense, useEffect } from 'react'
import { lazyRetry as lazy } from './lib/lazy'
import { autoUnlock } from './gated/loader'
import { HashRouter, useLocation, type Location } from 'react-router-dom'
import { Frame } from './shell/Shell'
import { KeyNav, PresenterConsole } from './shell/Present'
import { RollerRoutes } from './shell/Transition'
import ColdOpen from './views/ColdOpen'

const Road = lazy(() => import('./views/Road'))
const Mile = lazy(() => import('./views/Mile'))
const Core = lazy(() => import('./views/Core'))
const Network = lazy(() => import('./views/Network'))
const Certificate = lazy(() => import('./views/Certificate'))
const ScaleHouse = lazy(() => import('./views/ScaleHouse'))

function viewFor(loc: Location) {
  const [, a, b] = loc.pathname.split('/')
  switch (a) {
    case '': case undefined: return <ColdOpen />
    case 'road': return <Road />
    case 'mile': return <Mile n={Math.min(8, Math.max(1, parseInt(b || '1', 10) || 1))} />
    case 'core': return <Core />
    case 'network': return <Network />
    case 'certificate': return <Certificate />
    case 'scale-house': return <ScaleHouse />
    default: return <ColdOpen />
  }
}

function Routed() {
  const loc = useLocation()
  useEffect(() => { autoUnlock() }, [])
  if (loc.pathname === '/console') return <PresenterConsole />
  return (
    <Frame>
      <RollerRoutes render={(l) => <Suspense fallback={<div className="view-pad muted">Loading…</div>}>{viewFor(l)}</Suspense>} />
      <KeyNav />
    </Frame>
  )
}

export default function App() {
  return <HashRouter><Routed /></HashRouter>
}
