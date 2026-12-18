import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useStore } from '../store'
import { LensPicker, asset } from '../shell/Shell'
import { complete } from '../shell/progress'
import { SprayWand } from '../tools/SprayWand'
import { rng, crackPath, alligator } from '../lib/rand'
import { REDUCED, steam, burst } from '../lib/fx'
import { sfx, buzz } from '../ui/sound'
import { Icon } from '../ui/icons'

const STENCILS = ['LEADS IN A SHOEBOX', 'NOTES IN THE TRUCK', 'WHO OWNS THIS ACCOUNT?', 'RESULTS IN 3 INBOXES', 'CALL HIM, HE KNOWS', 'WHERE ARE WE ON THIS?']
const COLS = 40, ROWS = 24, GOAL = 0.5

export default function ColdOpen() {
  const nav = useNavigate()
  const renewed = useStore((s) => s.renewed)
  const setRenewed = useStore((s) => s.setRenewed)
  const [phase, setPhase] = useState<'weathered' | 'renewing' | 'fresh'>(renewed ? 'fresh' : 'weathered')
  const [held, setHeld] = useState(false)
  const [spraying, setSpraying] = useState(false)
  const [pct, setPct] = useState(0)
  const [wand, setWand] = useState<{ x: number; y: number } | null>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const cv = useRef<HTMLCanvasElement>(null)
  const grid = useRef<Uint8Array>(new Uint8Array(COLS * ROWS))
  const last = useRef<{ x: number; y: number } | null>(null)
  const lastSteam = useRef(0)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const autoTw = useRef<gsap.core.Tween | null>(null)

  /* paint the weathered surface */
  const paint = useCallback(() => {
    const c = cv.current, w = wrap.current
    if (!c || !w) return
    const W = w.clientWidth, H = w.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2)
    c.width = W * dpr; c.height = H * dpr; c.style.width = W + 'px'; c.style.height = H + 'px'
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    grid.current = new Uint8Array(COLS * ROWS); setPct(0)
    const img = new Image()
    img.src = asset('tex/asphalt.webp')
    const draw = () => {
      const r = rng(1956)
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#7d7a73'; ctx.fillRect(0, 0, W, H)
      if (img.complete && img.naturalWidth) { const pat = ctx.createPattern(img, 'repeat')!; ctx.globalAlpha = .9; ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1 }
      // oxidized, sun-bleached binder
      ctx.fillStyle = 'rgba(176,170,158,.62)'; ctx.fillRect(0, 0, W, H)
      for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, rr = 40 + r() * 160; const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${r() > .5 ? '90,86,80' : '205,200,190'},${.12 + r() * .18})`); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2) }
      // raveling: loose aggregate
      for (let i = 0; i < W * H / 260; i++) { ctx.fillStyle = r() > .5 ? 'rgba(60,58,54,.5)' : 'rgba(225,222,214,.45)'; ctx.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2) }
      // worn centerline
      ctx.fillStyle = 'rgba(232,206,120,.35)'
      for (let x = -20; x < W; x += 150) ctx.fillRect(x + r() * 8, H * .62, 86, 9)
      // worn stencils
      ctx.save(); ctx.font = `800 ${Math.max(22, W / 34)}px "Barlow Condensed", Overpass, sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.33)'; ctx.textAlign = 'center'
      const spots = [[.2, .2], [.72, .16], [.45, .38], [.16, .78], [.8, .74], [.55, .88]]
      STENCILS.forEach((s, i) => { ctx.save(); ctx.translate(spots[i][0] * W, spots[i][1] * H); ctx.rotate((r() - .5) * .12); ctx.fillText(s, 0, 0); ctx.restore() })
      ctx.restore()
      ctx.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 900; i++) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(r() * W, r() * H, 2 + r() * 6, 1 + r() * 3) }
      ctx.globalCompositeOperation = 'source-over'
      // cracks: longitudinal, transverse, block, alligator
      const crack = (pts: [number, number][], wdt: number) => {
        ctx.lineJoin = 'round'; ctx.lineCap = 'round'
        ctx.strokeStyle = 'rgba(232,228,220,.35)'; ctx.lineWidth = wdt + 2.5; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0] + 1, p[1] + 1) : ctx.moveTo(p[0] + 1, p[1] + 1)); ctx.stroke()
        ctx.strokeStyle = '#141414'; ctx.lineWidth = wdt; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke()
      }
      for (let i = 0; i < 4; i++) crack(crackPath(r, r() * W * .3 - 40, H * (.15 + r() * .7), W * (.35 + r() * .5), (r() - .5) * .3, .9, 11), 1.6 + r() * 1.8)
      for (let i = 0; i < 6; i++) crack(crackPath(r, r() * W, r() * H * .4 - 20, H * (.25 + r() * .45), Math.PI / 2 + (r() - .5) * .5, .9, 10), 1.2 + r() * 1.6)
      for (let i = 0; i < 4; i++) for (const p of alligator(r, W * (.15 + r() * .7), H * (.25 + r() * .55), 180 + r() * 160, 110 + r() * 80)) crack(p, 1.3)
      // potholes
      for (let i = 0; i < 2; i++) { const x = W * (.2 + r() * .6), y = H * (.3 + r() * .5), rr = 12 + r() * 14; ctx.fillStyle = '#2a2826'; ctx.beginPath(); ctx.ellipse(x, y, rr * 1.4, rr, r(), 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(230,226,218,.4)'; ctx.lineWidth = 2; ctx.stroke() }
    }
    if (img.complete) draw(); else { draw(); img.onload = draw }
  }, [])

  useEffect(() => {
    if (phase !== 'weathered') return
    paint()
    const ro = new ResizeObserver(() => { if (phaseRef.current === 'weathered' && !grid.current.some(Boolean)) paint() })
    if (wrap.current) ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [phase, paint])

  const finish = useCallback(() => {
    if (phaseRef.current !== 'weathered') return
    autoTw.current?.kill()
    setPhase('renewing'); setSpraying(false); sfx.stopLoop('spray'); setHeld(false)
    sfx.startup(); buzz([20, 40, 20])
    const c = cv.current
    if (wrap.current) burst(wrap.current, undefined, 60, 1.4)
    gsap.to(c, { opacity: 0, duration: REDUCED ? .1 : 1.1, ease: 'power2.in', onComplete: () => { setPhase('fresh'); setRenewed(true); complete('renew') } })
  }, [setRenewed])

  const sprayAt = useCallback((x: number, y: number) => {
    const c = cv.current, w = wrap.current
    if (!c || !w || phaseRef.current !== 'weathered') return
    const ctx = c.getContext('2d')!
    const W = w.clientWidth, H = w.clientHeight
    const R = Math.max(46, Math.min(92, W * .065))
    const from = last.current || { x, y }
    const dist = Math.hypot(x - from.x, y - from.y), steps = Math.max(1, Math.ceil(dist / (R / 3)))
    ctx.globalCompositeOperation = 'destination-out'
    for (let s = 1; s <= steps; s++) {
      const px = from.x + (x - from.x) * (s / steps), py = from.y + (y - from.y) * (s / steps)
      const g = ctx.createRadialGradient(px, py, 0, px, py, R)
      g.addColorStop(0, 'rgba(0,0,0,.95)'); g.addColorStop(.6, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, R, 0, Math.PI * 2); ctx.fill()
      for (let k = 0; k < 8; k++) { const a = Math.random() * Math.PI * 2, d = R * (.7 + Math.random() * .6); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.beginPath(); ctx.arc(px + Math.cos(a) * d, py + Math.sin(a) * d, 1 + Math.random() * 3, 0, Math.PI * 2); ctx.fill() }
      // coverage grid
      const cw = W / COLS, ch = H / ROWS, rr = R * .75
      for (let gy = Math.max(0, Math.floor((py - rr) / ch)); gy <= Math.min(ROWS - 1, Math.floor((py + rr) / ch)); gy++)
        for (let gx = Math.max(0, Math.floor((px - rr) / cw)); gx <= Math.min(COLS - 1, Math.floor((px + rr) / cw)); gx++)
          if (Math.hypot((gx + .5) * cw - px, (gy + .5) * ch - py) < rr) grid.current[gy * COLS + gx] = 1
    }
    ctx.globalCompositeOperation = 'source-over'
    last.current = { x, y }
    const now = performance.now()
    if (now - lastSteam.current > 70) { lastSteam.current = now; const b = w.getBoundingClientRect(); steam(b.left + x, b.top + y, 2) }
    let n = 0; for (const v of grid.current) n += v
    const p = n / grid.current.length
    setPct(p)
    if (p >= GOAL) finish()
  }, [finish])

  const local = (e: React.PointerEvent) => { const b = wrap.current!.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top } }
  const down = (e: React.PointerEvent) => {
    if (phase !== 'weathered') return
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    const p = local(e); setHeld(true); setSpraying(true); setWand(p); last.current = null
    sfx.unlock(); sfx.loop('spray', 2400, .05); buzz(10); sprayAt(p.x, p.y)
  }
  const move = (e: React.PointerEvent) => {
    if (phase !== 'weathered') return
    const p = local(e)
    if (held || e.pointerType === 'mouse') setWand(p)
    if (spraying) sprayAt(p.x, p.y)
  }
  const up = () => { setSpraying(false); last.current = null; sfx.stopLoop('spray') }
  useEffect(() => () => sfx.stopLoop('spray'), [])

  const autoRenew = () => {
    if (phase !== 'weathered' || !wrap.current) return
    const W = wrap.current.clientWidth, H = wrap.current.clientHeight
    const rows = 5, path: [number, number][] = []
    for (let i = 0; i < rows; i++) { const y = H * (.1 + i * .2); path.push(i % 2 ? [W * .95, y] : [W * .05, y], i % 2 ? [W * .05, y] : [W * .95, y]) }
    const o = { t: 0 }
    setHeld(true); setSpraying(true); last.current = null; sfx.loop('spray', 2400, .05)
    autoTw.current = gsap.to(o, {
      t: 1, duration: REDUCED ? .3 : 3, ease: 'none',
      onUpdate() {
        const f = o.t * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), k = f - i
        const x = path[i][0] + (path[i + 1][0] - path[i][0]) * k, y = path[i][1] + (path[i + 1][1] - path[i][1]) * k
        setWand({ x, y }); sprayAt(x, y)
      },
      onComplete: finish,
    })
  }

  const weatherAgain = () => { gsap.set(cv.current, { opacity: 1 }); grid.current = new Uint8Array(COLS * ROWS); setPct(0); setWand(null); setPhase('weathered') }
  const lit = phase !== 'weathered'

  return (
    <div className={`co ${lit ? 'lit' : ''}`}>
      <div className="co-fresh">
        <div className="co-tex" />
        <img className="co-mark" src={asset('brand/ami-icon.png')} alt="" aria-hidden="true" />
        <div className="co-content">
          <div className="eyebrow co-a1">Asphalt Materials, Inc. × Salesforce</div>
          <h1 className="co-title co-a2"><span>The Five-Year</span><span>Road</span></h1>
          <div className="co-center" aria-hidden="true">
            <div className="co-line" />
            {Array.from({ length: 44 }).map((_, i) => <i key={i} className="rpm" style={{ left: `${-3800 + 149 + i * 190}px`, animationDelay: `${(i % 14) * .18}s` }} />)}
          </div>
          <p className="co-tag co-a3">Roads that last. <b>Relationships that last longer.</b></p>
          <div className="co-below">
            <p className="lead co-a4">AMI has been building longer-lasting, safer roads since 1956. Its specialty products earn their place the slow way: field trials, years of monitoring, then a place in the spec. This is a story about keeping every conversation along that road, so the record lasts as long as the pavement.</p>
            <div className="co-cta co-a5">
              <button className="btn y" onClick={() => nav('/road')}>Drive the five years <Icon n="arrow" s={18} /></button>
              <button className="btn" onClick={() => document.getElementById('co-lens')?.scrollIntoView({ behavior: 'smooth' })}><Icon n="eye" s={18} /> Choose your lens</button>
              <button className="btn ghost" onClick={() => nav('/scale-house')}><Icon n="lock" s={18} /> Evaluators: the Scale House</button>
            </div>
            <div className="co-facts co-a5">
              {[['Since 1956', 'Building longer-lasting, safer roads'], ['6 states', 'IN · IL · OH · KY · IA · WI'], ['Binders · emulsions', 'Plus pavement preservation'], ['HC+M', 'A proud Heritage Construction + Materials company']].map(([a, b]) => (
                <div key={a}><b>{a}</b><span>{b}</span></div>
              ))}
              <span className="tag-src">Source: asphalt-materials.com</span>
            </div>
            <section id="co-lens" className="co-lens co-a5">
              <div className="eyebrow">I'm looking at this as…</div>
              <LensPicker />
            </section>
            <div className="co-foot co-a5">
              <img src={asset('brand/hcm-seal.png')} alt="Heritage Construction + Materials family seal" />
              <button className="btn small ghost" onClick={weatherAgain}><Icon n="reset" s={14} /> Weather it again</button>
            </div>
          </div>
        </div>
      </div>

      {phase !== 'fresh' && (
        <div ref={wrap} className={`co-old ${held ? 'held' : ''}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { if (!spraying) setWand(null) }} data-noswipe>
          <canvas ref={cv} />
          {phase === 'weathered' && (
            <>
              <div className="co-hint" style={{ opacity: held ? 0 : 1 }}>
                <div className="eyebrow">Asphalt Materials, Inc. × Salesforce</div>
                <h2>Every road weathers.</h2>
                <p>Grab the wand. Spray to renew.</p>
                <button className="btn y" onPointerDown={(e) => e.stopPropagation()} onClick={autoRenew}><Icon n="spark" s={18} /> Renew it for me</button>
              </div>
              <div className="co-meter" aria-live="polite"><span>Renewed</span><i><b style={{ width: `${Math.min(100, pct / GOAL * 100)}%` }} /></i></div>
              <div className={`co-wand ${wand ? '' : 'rest grab-hint'}`} style={wand ? { transform: `translate(${wand.x}px, ${wand.y}px)` } : undefined} aria-hidden="true">
                <SprayWand spraying={spraying} />
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
