import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, useUI } from '../store'
import { CRACKS, NOTEBOOK, AFTER_RETIRE, RECORD, RETIRE_T, ROAD, SEASON_LABEL, seasonOf, type Crack } from '../content/road'
import { rng, crackPath, alligator, toD, clamp, mix } from '../lib/rand'
import { complete, sealCrack } from '../shell/progress'
import { asset } from '../shell/Shell'
import { Icon } from '../ui/icons'
import { sfx, buzz } from '../ui/sound'
import { REDUCED, burst, sparks } from '../lib/fx'
import '../styles/road.css'

const VW = 1600, VH = 600
const ROAD_TOP = 262, CENTER = 410, ROAD_BOT = 555
const X = (t: number) => 100 + t * 280
const SECONDS_PER_YEAR = 7

type Geo = { pts: [number, number][]; decor: [number, number][][] }
function useCrackGeo() {
  return useMemo(() => {
    const out: Record<string, Geo> = {}
    CRACKS.forEach((c, i) => {
      const r = rng(100 + i * 17)
      const x = X(c.t)
      let pts: [number, number][]
      if (c.kind === 'trans') pts = crackPath(r, x + (r() - .5) * 20, ROAD_TOP + 10, c.len, Math.PI / 2 + (r() - .5) * .3, .7, 9)
      else if (c.kind === 'block') { const a = crackPath(r, x - c.len / 2, c.cy, c.len * .6, 0, .5, 10); const l = a[a.length - 1]; pts = a.concat(crackPath(r, l[0], l[1], c.len * .5, Math.PI / 2 * (l[1] > 330 ? -1 : 1), .4, 9).slice(1)) }
      else pts = crackPath(r, x - c.len / 2, c.cy, c.len, (r() - .5) * .2, .55, 10)
      pts = pts.map(([px, py]) => [px, clamp(py, ROAD_TOP + 8, CENTER - 10)])
      const decor = c.kind === 'gator' ? alligator(r, x, c.cy, c.len * .8, 80, 6).map((p) => p.map(([px, py]) => [px, clamp(py, ROAD_TOP + 8, CENTER - 10)] as [number, number])) : []
      out[c.id] = { pts, decor }
    })
    return out
  }, [])
}

function Gauge({ v, label, tone }: { v: number; label: string; tone: 'bad' | 'good' }) {
  const a = Math.PI * (1 - v / 100)
  const col = v > 80 ? '#2E9E5B' : v > 55 ? '#F5A623' : '#D64545'
  return (
    <div className="gauge" title={`${label}: ${Math.round(v)} of 100`}>
      <svg viewBox="0 0 100 58" width="86" height="50" aria-hidden="true">
        <path d="M8 52 A42 42 0 0 1 92 52" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="9" strokeLinecap="round" />
        <path d="M8 52 A42 42 0 0 1 92 52" fill="none" stroke={col} strokeWidth="9" strokeLinecap="round" pathLength={100} strokeDasharray={`${v} 100`} style={{ transition: 'stroke-dasharray .4s, stroke .4s' }} />
        <line x1="50" y1="52" x2={50 + Math.cos(a) * 34} y2={52 - Math.sin(a) * 34} stroke="#fff" strokeWidth="3" strokeLinecap="round" style={{ transition: 'all .4s' }} />
        <circle cx="50" cy="52" r="5" fill="#fff" />
      </svg>
      <div><b style={{ color: col }}>{Math.round(v)}</b><span>{label}</span><i className={tone}>{tone === 'bad' ? 'Today' : 'One record'}</i></div>
    </div>
  )
}

/* ---------- weather overlay (snow / rain / leaves / heat) ---------- */
function Weather({ season, running }: { season: string; running: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current; if (!c || REDUCED) return
    const ctx = c.getContext('2d')!
    let raf = 0, W = 0, H = 0
    const fit = () => { const dpr = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0) }
    fit()
    const ro = new ResizeObserver(fit); ro.observe(c)
    const n = season === 'winter' ? 120 : season === 'spring' ? 140 : season === 'fall' ? 40 : 0
    const ps = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .5 + Math.random(), s: Math.random() }))
    const loop = () => {
      ctx.clearRect(0, 0, W, H)
      for (const p of ps) {
        if (season === 'winter') { p.y += p.v * .9; p.x += Math.sin((p.y + p.s * 100) / 30) * .4; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(p.x, p.y, 1 + p.s * 2, 0, 7); ctx.fill() }
        else if (season === 'spring') { p.y += p.v * 9; p.x -= 1.5; ctx.strokeStyle = 'rgba(200,220,240,.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 3, p.y + 12); ctx.stroke() }
        else if (season === 'fall') { p.y += p.v * .8; p.x += Math.sin((p.y + p.s * 200) / 40) * 1.2 + .3; ctx.fillStyle = p.s > .5 ? 'rgba(214,120,40,.8)' : 'rgba(190,150,40,.8)'; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.y / 20); ctx.fillRect(-3, -1.5, 6, 3); ctx.restore() }
        if (p.y > H) { p.y = -10; p.x = Math.random() * (W + 40) }
        if (p.x < -20) p.x = W + 10
      }
      if (running || n) raf = requestAnimationFrame(loop)
    }
    if (n) raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [season, running])
  return <canvas ref={cv} className="weather" aria-hidden="true" />
}

/* ---------- AMI distributor truck ---------- */
function Truck({ x, moving }: { x: number; moving: boolean }) {
  return (
    <g transform={`translate(${x - 70} 452)`} className={moving ? 'truck moving' : 'truck'}>
      <ellipse cx="72" cy="72" rx="80" ry="7" fill="rgba(0,0,0,.45)" />
      <rect x="4" y="18" width="104" height="40" rx="18" fill="#3B4753" stroke="#1B1D1F" strokeWidth="2" />
      <rect x="4" y="30" width="104" height="8" fill="#FFC423" />
      <text x="56" y="54" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="800" fontSize="13" fill="#fff" letterSpacing="1">ASPHALT MATERIALS</text>
      <rect x="0" y="56" width="152" height="8" rx="2" fill="#26292C" />
      <path d="M110 22 h22 l14 16 v20 h-36z" fill="#FFC423" stroke="#1B1D1F" strokeWidth="2" />
      <path d="M116 27 h14 l9 11 h-23z" fill="#9CC3DA" stroke="#1B1D1F" strokeWidth="1.5" />
      {[24, 44, 124].map((wx) => <g key={wx} transform={`translate(${wx} 66)`}><circle r="9.5" fill="#111" /><g className="spin"><circle r="4.5" fill="#8A8F94" /><rect x="-1" y="-8" width="2" height="16" fill="#555" /></g></g>)}
    </g>
  )
}

export default function Road() {
  const nav = useNavigate()
  const t = useStore((s) => s.year)
  const setT = useStore((s) => s.setYear)
  const sealed = useStore((s) => s.sealed)
  const done = useStore((s) => s.done)
  const toast = useUI((s) => s.toast)
  const geo = useCrackGeo()
  const [playing, setPlaying] = useState(false)
  const [pauseAt, setPauseAt] = useState(true)
  const [sel, setSel] = useState<string | null>(null)
  const [touched, setTouched] = useState<Record<string, boolean[]>>({})
  const [wand, setWand] = useState<{ x: number; y: number } | null>(null)
  const [tracing, setTracing] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const tRef = useRef(t); tRef.current = t
  const season = seasonOf(Math.min(t, 4.999))
  const year = ROAD.startYear + Math.min(4, Math.floor(t))
  const FORM = .15
  const visible = CRACKS.filter((c) => t >= c.t - FORM)
  const selC = CRACKS.find((c) => c.id === sel) || null

  /* ---- driving through time ---- */
  useEffect(() => {
    if (!playing) return
    let raf = 0, last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(.1, (now - last) / 1000); last = now
      const prev = tRef.current, next = Math.min(5, prev + dt / SECONDS_PER_YEAR)
      const hit = pauseAt ? CRACKS.find((c) => prev < c.t && next >= c.t && !useStore.getState().sealed[c.id]) : null
      if (hit) { setT(hit.t); setPlaying(false); setSel(hit.id); sfx.clunk(); buzz([30, 30, 30]); toast(`A crack opened: ${hit.title}`); return }
      setT(next)
      if (next >= 5) { setPlaying(false); return }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [playing, pauseAt, setT, toast])

  useEffect(() => { if (t >= 5 && !done.drive) complete('drive') }, [t, done.drive])

  /* ---- condition indices ---- */
  const wear = t * 3.2
  const openPenalty = visible.filter((c) => t >= c.t && !sealed[c.id]).reduce((a, c) => a + 5 + clamp((t - c.t) / 1.2) * 4, 0)
  const todayRCI = clamp(100 - wear - openPenalty, 18, 100)
  const recordRCI = clamp(99 - t * 0.5, 0, 100)
  const age = clamp(t / 5) * (1 - Object.keys(sealed).length / 14)

  /* ---- sealing by tracing ---- */
  const toSvg = (e: React.PointerEvent) => {
    const s = svg.current!, p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY
    const m = s.getScreenCTM(); if (!m) return { x: 0, y: 0 }
    const q = p.matrixTransform(m.inverse()); return { x: q.x, y: q.y }
  }
  const finishSeal = useCallback((c: Crack) => {
    setTouched((o) => ({ ...o, [c.id]: geo[c.id].pts.map(() => true) }))
    setTracing(false); setWand(null); sfx.stopLoop('seal')
    const el = document.querySelector(`[data-crack="${c.id}"]`)
    sealCrack(c.id, c.fix, el)
    setTimeout(() => document.querySelector('.seal-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350)
  }, [geo])
  const traceAt = (p: { x: number; y: number }, c: Crack | null = selC) => {
    if (!c || sealed[c.id]) return
    const selC = c
    const pts = geo[selC.id].pts
    const cur = touched[selC.id] || pts.map(() => false)
    let changed = false
    const nxt = cur.map((v, i) => { if (v) return v; if (Math.hypot(pts[i][0] - p.x, pts[i][1] - p.y) < 26) { changed = true; return true } return v })
    if (changed) {
      setTouched((o) => ({ ...o, [selC.id]: nxt }))
      if (Math.random() < .3) { const b = svg.current!.getBoundingClientRect(); sparks(b.left + p.x / VW * b.width, b.top + p.y / VH * b.height, 4) }
      if (nxt.filter(Boolean).length / nxt.length >= .8) finishSeal(selC)
    }
  }
  const onDown = (e: React.PointerEvent) => {
    const p = toSvg(e)
    let target = selC && !sealed[selC.id] && t >= selC.t ? selC : null
    if (!target) {
      // pressing on (or near) any open crack picks it up and starts sealing
      let best: Crack | null = null, bd = 44
      for (const c of CRACKS) { if (t < c.t || sealed[c.id]) continue; for (const q of geo[c.id].pts) { const d = Math.hypot(q[0] - p.x, q[1] - p.y); if (d < bd) { bd = d; best = c } } }
      if (!best) return
      target = best; setSel(best.id); setPlaying(false)
    }
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    setTracing(true); setWand(p); sfx.loop('seal', 700, .04); traceAt(p, target)
  }
  const onMove = (e: React.PointerEvent) => {
    if (!selC || sealed[selC.id]) return
    const p = toSvg(e); setWand(p)
    if (tracing) traceAt(p)
  }
  const onUp = () => { setTracing(false); sfx.stopLoop('seal') }
  useEffect(() => () => sfx.stopLoop('seal'), [])

  const autoSeal = () => {
    if (!selC || sealed[selC.id]) return
    const pts = geo[selC.id].pts
    let i = 0
    sfx.loop('seal', 700, .04)
    const id = setInterval(() => {
      i++
      setWand({ x: pts[Math.min(i, pts.length - 1)][0], y: pts[Math.min(i, pts.length - 1)][1] })
      setTouched((o) => ({ ...o, [selC.id]: pts.map((_, k) => k <= i) }))
      if (i >= pts.length - 1) { clearInterval(id); finishSeal(selC) }
    }, REDUCED ? 5 : 45)
  }

  /* ---- scrubber ---- */
  const track = useRef<HTMLDivElement>(null)
  const scrubFrom = (clientX: number) => {
    const b = track.current!.getBoundingClientRect()
    setT(clamp((clientX - b.left) / b.width) * 5)
  }
  const onTrackDown = (e: React.PointerEvent) => { (e.currentTarget as Element).setPointerCapture?.(e.pointerId); setPlaying(false); scrubFrom(e.clientX); sfx.click() }
  const onTrackMove = (e: React.PointerEvent) => { if (e.buttons) scrubFrom(e.clientX) }
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 1 : .25
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setT(t + step) }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setT(t - step) }
    if (e.key === 'Home') setT(0)
    if (e.key === 'End') setT(5)
  }

  const nb = NOTEBOOK.filter((e) => t >= e.t)
  const nbAfter = AFTER_RETIRE.filter((e) => t >= e.t)
  const rec = RECORD.filter((e) => t >= e.t)
  const nSealed = CRACKS.filter((c) => sealed[c.id]).length
  const sky = { winter: ['#6E7F8F', '#B9C6D0'], spring: ['#5F86A8', '#A9C5DA'], summer: ['#3F86C6', '#BFE0F5'], fall: ['#7C7FA0', '#E7C9A0'] }[season]!
  const grass = { winter: '#D9DFE3', spring: '#5E8A3A', summer: '#6C8E35', fall: '#8C7A3A' }[season]!
  const tree = { winter: '#6A6E70', spring: '#4F7D34', summer: '#3F6B2A', fall: '#B8682A' }[season]!

  return (
    <div className="road-view">
      <header className="rv-head">
        <div>
          <div className="eyebrow">{ROAD.place}</div>
          <h2>Year {Math.min(5, Math.floor(t) + 1)} <span className="muted">· {year}</span> <em>{SEASON_LABEL[season]}</em></h2>
        </div>
        <div className="rv-gauges">
          <Gauge v={todayRCI} label="Condition" tone="bad" />
          <Gauge v={recordRCI} label="Condition" tone="good" />
        </div>
        <div className="rv-ctl">
          <button className="btn y" onClick={() => { if (t >= 5) setT(0); setSel(null); setPlaying(!playing); sfx.unlock(); sfx.click() }}><Icon n={playing ? 'pause' : 'play'} s={16} /> {playing ? 'Pause' : t >= 5 ? 'Drive again' : t > 0 ? 'Keep driving' : 'Drive'}</button>
          <label className="rv-check"><input type="checkbox" checked={pauseAt} onChange={(e) => setPauseAt(e.target.checked)} /> Stop at cracks</label>
        </div>
      </header>

      <div className="rv-scene">
        <svg ref={svg} viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid meet" className={`scene ${selC && !sealed[selC.id] && t >= selC.t ? 'sealing' : ''}`}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onPointerLeave={() => { if (!tracing) setWand(null) }} role="img" aria-label={`The test section in ${season}, year ${Math.floor(t) + 1}. ${visible.length} cracks have opened, ${nSealed} sealed.`}>
          <defs>
            <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
            <pattern id="asph" width="256" height="256" patternUnits="userSpaceOnUse"><image href={asset('tex/asphalt.webp')} width="256" height="256" /></pattern>
            <filter id="soft"><feGaussianBlur stdDeviation="1.2" /></filter>
          </defs>
          <rect width={VW} height={VH} fill="url(#sky)" style={{ transition: 'fill 1s' }} />
          {/* sun */}
          <circle cx={season === 'summer' ? 1280 : season === 'winter' ? 1380 : 1330} cy={season === 'summer' ? 60 : 110} r={season === 'summer' ? 34 : 26} fill={season === 'summer' ? '#FFF2B0' : '#F3E7C9'} opacity=".9" />
          {/* far fields + treeline */}
          <rect y="205" width={VW} height="60" fill={grass} opacity=".8" />
          {Array.from({ length: 34 }).map((_, i) => { const r = rng(i + 3); const x = i * 50 + r() * 30; const s = 14 + r() * 16; return (x > 150 && x < 460) || (x > 990 && x < 1110) ? null : <ellipse key={i} cx={x} cy={214 - s * .4} rx={s} ry={s * .9} fill={tree} opacity=".92" /> })}
          {/* AMI terminal tanks */}
          <g className="terminal">
            {[[190, 70], [270, 92], [360, 76]].map(([x, h], i) => (
              <g key={i}>
                <rect x={x} y={232 - h} width="74" height={h} fill="#C9CED2" stroke="#7E868D" />
                <ellipse cx={x + 37} cy={232 - h} rx="37" ry="7" fill="#DDE1E4" stroke="#7E868D" />
                <rect x={x} y={232 - h + 18} width="74" height="9" fill="#FFC423" />
              </g>
            ))}
            <text x="307" y="182" textAnchor="middle" fontFamily="Barlow Condensed" fontWeight="800" fontSize="15" fill="#323E49">AMI</text>
            <rect x="160" y="226" width="300" height="8" fill="#9AA1A7" />
          </g>
          {/* grain elevator */}
          <g><rect x="1010" y="120" width="26" height="112" fill="#BDB6A8" /><rect x="1036" y="140" width="26" height="92" fill="#C9C2B4" /><rect x="1062" y="128" width="26" height="104" fill="#B5AE9F" /><rect x="1020" y="98" width="30" height="24" fill="#A59E90" /></g>
          {/* crossbuck */}
          <g transform="translate(1520 160)"><rect x="-2" y="0" width="4" height="100" fill="#ddd" /><g transform="translate(0 18)"><rect x="-34" y="-5" width="68" height="10" fill="#fff" stroke="#222" transform="rotate(32)" /><rect x="-34" y="-5" width="68" height="10" fill="#fff" stroke="#222" transform="rotate(-32)" /></g><circle cx="-9" cy="48" r="6" fill={t >= 4.7 && t < 4.95 ? '#ff3b3b' : '#552222'} /><circle cx="9" cy="48" r="6" fill={t >= 4.7 && t < 4.95 ? '#552222' : '#552222'} /></g>
          {/* shoulders */}
          <rect y="250" width={VW} height="14" fill={grass} />
          <rect y={ROAD_BOT} width={VW} height={VH - ROAD_BOT} fill="#8C8577" />
          <rect y={ROAD_BOT + 6} width={VW} height={VH - ROAD_BOT} fill="url(#asph)" opacity=".35" />
          {/* lanes */}
          <rect y={ROAD_TOP} width={VW} height={CENTER - ROAD_TOP} fill={mix('#34373A', '#8A857C', age)} />
          <rect y={ROAD_TOP} width={VW} height={CENTER - ROAD_TOP} fill="url(#asph)" opacity={.55 + age * .3} style={{ mixBlendMode: 'multiply' }} />
          <rect y={CENTER} width={VW} height={ROAD_BOT - CENTER} fill="#222528" />
          <rect y={CENTER} width={VW} height={ROAD_BOT - CENTER} fill="url(#asph)" opacity=".5" style={{ mixBlendMode: 'multiply' }} />
          {/* rail crossing */}
          <g opacity=".95">
            {Array.from({ length: 16 }).map((_, i) => { const y = ROAD_TOP - 10 + i * 22; const x = 1470 + (y - ROAD_TOP) * .18; return <rect key={i} x={x - 34} y={y} width="68" height="9" fill={done.mm7 ? '#2a2420' : '#6b5440'} rx="1" /> })}
            <line x1={1470 - 18} y1={ROAD_TOP - 14} x2={1470 - 18 + 360 * .18} y2={ROAD_TOP + 346} stroke="#9aa3aa" strokeWidth="4" />
            <line x1={1470 + 18} y1={ROAD_TOP - 14} x2={1470 + 18 + 360 * .18} y2={ROAD_TOP + 346} stroke="#9aa3aa" strokeWidth="4" />
          </g>
          {/* edge lines + centerline */}
          <rect y={ROAD_TOP + 4} width={VW} height="4" fill="#E9E7E1" opacity={.85 - age * .5} />
          <rect y={ROAD_BOT - 8} width={VW} height="4" fill="#F2F2F2" opacity=".9" />
          {Array.from({ length: 23 }).map((_, i) => <rect key={i} x={i * 72} y={CENTER - 3} width="44" height="6" fill="#FFC423" opacity={.95} />)}
          {/* lane labels painted on the road */}
          <text x="44" y={CENTER - 52} className="lane-paint" opacity={clamp(.6 - age * .5, .12, .6)}>TODAY · THE NOTEBOOK</text>
          <text x="44" y={CENTER + 40} className="lane-paint">ONE SHARED RECORD</text>
          {/* reflectors in the record lane: one per logged activity */}
          {RECORD.map((e, i) => t >= e.t && (
            <g key={i} className="rpm-s" style={{ animationDelay: `${i * .3}s` }}><title>{e.text}</title>
              <rect x={X(e.t) - 7} y={CENTER + 10} width="14" height="9" rx="2.5" fill="#EDEDED" stroke="#222" /><rect x={X(e.t) - 5} y={CENTER + 12} width="10" height="5" rx="1.5" fill="#FFC423" />
            </g>
          ))}
          {/* plow in winter */}
          {season === 'winter' && !REDUCED && (
            <g className="plow"><rect x="0" y="300" width="70" height="34" rx="5" fill="#E8792B" /><rect x="70" y="306" width="22" height="24" rx="3" fill="#E8792B" /><path d="M94 296 l18 6 v34 l-18 4z" fill="#9AA3AA" /><circle cx="16" cy="338" r="7" fill="#111" /><circle cx="56" cy="338" r="7" fill="#111" /><circle cx="80" cy="338" r="7" fill="#111" /></g>
          )}
          {/* cracks */}
          {visible.map((c) => {
            const g = geo[c.id], grow = clamp((t - c.t + FORM) / FORM), wdt = 2.6 + clamp((t - c.t) / 1.5) * 3.4
            const isSealed = !!sealed[c.id], tch = touched[c.id] || []
            const d = toD(g.pts)
            return (
              <g key={c.id} data-crack={c.id} className={`crack ${sel === c.id ? 'sel' : ''}`}>
                {!isSealed && g.decor.map((p, k) => <path key={k} d={toD(p)} fill="none" stroke="#121314" strokeWidth={wdt * .6} strokeLinecap="round" opacity={grow} />)}
                {isSealed ? (
                  <>
                    <path d={d} fill="none" stroke="#0c0d0e" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={d} fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="2" strokeLinecap="round" transform="translate(0 -2)" />
                  </>
                ) : (
                  <>
                    <path d={d} fill="none" stroke="rgba(215,210,200,.6)" strokeWidth={wdt + 3.5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - grow} transform="translate(1 1)" />
                    <path d={d} fill="none" stroke="#0f1011" strokeWidth={wdt} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - grow} />
                    {g.pts.map((p, k) => k > 0 && tch[k] && tch[k - 1] ? <line key={k} x1={g.pts[k - 1][0]} y1={g.pts[k - 1][1]} x2={p[0]} y2={p[1]} stroke="#0c0d0e" strokeWidth="13" strokeLinecap="round" /> : null)}
                    {sel === c.id && <path d={d} fill="none" stroke="#FFC423" strokeWidth="2" strokeDasharray="6 8" className="trace-guide" />}
                  </>
                )}
                {/* marker sign */}
                {grow >= 1 && <g transform={`translate(${g.pts[0][0]} ${Math.max(ROAD_TOP - 22, g.pts[0][1] - 40)})`} className="marker" onPointerDown={(e) => { e.stopPropagation(); setSel(c.id); setPlaying(false); sfx.click() }} role="button" aria-label={`${c.title}${isSealed ? ' (sealed)' : ''}`} tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') setSel(c.id) }}>
                  {isSealed ? (<><circle r="13" fill="#2E9E5B" stroke="#fff" strokeWidth="2" /><path d="M-6 0 l4 4 l8 -8" stroke="#fff" strokeWidth="3" fill="none" /></>) : (
                    <g className={sel === c.id ? '' : 'pulse'}><rect x="-13" y="-13" width="26" height="26" transform="rotate(45)" fill="#FFC423" stroke="#1B1D1F" strokeWidth="2.5" /><text y="6" textAnchor="middle" fontSize="18" fontWeight="900" fill="#1B1D1F">!</text></g>
                  )}
                </g>}
              </g>
            )
          })}
          {/* truck = now */}
          <Truck x={X(Math.min(t, 5))} moving={playing} />
          {/* sealant wand */}
          {wand && selC && !sealed[selC.id] && (
            <g transform={`translate(${wand.x} ${wand.y})`} pointerEvents="none">
              <ellipse rx="16" ry="6" fill="rgba(0,0,0,.4)" />
              <path d="M-8 -4 L-14 -70 L-2 -70 L4 -4 Z" fill="#30353A" stroke="#111" strokeWidth="2" />
              <rect x="-20" y="-112" width="22" height="44" rx="6" fill="#FFC423" stroke="#111" strokeWidth="2" transform="rotate(-8 -9 -90)" />
              <rect x="-12" y="-8" width="20" height="9" rx="3" fill="#8A9096" stroke="#111" />
            </g>
          )}
        </svg>
        <Weather season={season} running={playing} />

        <aside className={`notebook ${t >= RETIRE_T ? 'retired' : ''}`} aria-label="Walt's notebook">
          <div className="nb-h">Walt's notebook <span>31 yrs on the road</span></div>
          <ul>{nb.map((e) => <li key={e.text}>{e.text}</li>)}</ul>
          {t >= RETIRE_T && <div className="nb-stamp">Retired with Walt</div>}
          {nbAfter.length > 0 && <ul className="nb-after">{nbAfter.map((e) => <li key={e.text}>{e.text}</li>)}</ul>}
        </aside>
        <aside className="record" aria-label="The shared record">
          <div className="rc-h"><span className="rc-ic">A</span><div><b>Wabash Bend County Hwy Dept</b><span>Account · {rec.length} activities · nothing lost</span></div></div>
          <ul>{[...rec].reverse().map((e) => <li key={e.text} className={e.strong ? 'strong' : ''}><Icon n={e.icon || 'check'} s={13} /><span>{e.text}</span></li>)}</ul>
        </aside>
        {t === 0 && !playing && <div className="rv-hint">Drag the green mile marker through five years, or press <b>Drive</b>.</div>}
        {t >= 5 && (
          <div className="rv-final">
            <div className="eyebrow">Five years on</div>
            <h3>{nSealed === CRACKS.length ? 'Every crack sealed before it spread.' : `${CRACKS.length - nSealed} cracks still open in the notebook lane.`}</h3>
            <p>The record lane kept {RECORD.length} moments, through a retirement, a complaint and a new team. That's the difference one shared record makes.</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn y" onClick={() => nav('/mile/1')}>Try it at the mile markers <Icon n="arrow" s={16} /></button>
              <button className="btn" onClick={() => { setT(0); setSel(null) }}>Back to 2027</button>
            </div>
          </div>
        )}
      </div>

      <div className="scrub" data-keys>
        <div className="scrub-track" ref={track} onPointerDown={onTrackDown} onPointerMove={onTrackMove} role="slider" tabIndex={0} aria-label="Year on the test section" aria-valuemin={0} aria-valuemax={5} aria-valuenow={Math.round(t * 100) / 100} aria-valuetext={`Year ${Math.floor(t) + 1}, ${season}`} onKeyDown={onKey}>
          <div className="scrub-seasons" />
          <div className="scrub-fill" style={{ width: `${t / 5 * 100}%` }} />
          {[0, 1, 2, 3, 4, 5].map((y) => <div key={y} className="scrub-tick" style={{ left: `${y / 5 * 100}%` }}><span>{ROAD.startYear + y}</span></div>)}
          {CRACKS.map((c) => <button key={c.id} className={`scrub-crack ${sealed[c.id] ? 'ok' : t >= c.t ? 'open' : ''}`} style={{ left: `${c.t / 5 * 100}%` }} title={c.title} onPointerDown={(e) => { e.stopPropagation(); setPlaying(false); setT(c.t + .01); setSel(c.id) }} />)}
          <div className="mm-post" style={{ left: `${t / 5 * 100}%` }} aria-hidden="true">
            <div className="mm-sign"><small>YEAR</small><b>{Math.min(5, Math.floor(t) + 1)}</b></div><div className="mm-stake" />
          </div>
        </div>
      </div>

      <section className="rv-below">
        <div className={`seal-card ${selC ? 'on' : ''}`}>
          {selC ? (
            <>
              <div className="sc-top"><span className="chip y">Year {Math.floor(selC.t) + 1} · {seasonOf(selC.t)}</span>{sealed[selC.id] ? <span className="chip ok">Sealed</span> : <span className="chip">Open crack</span>}<span className="tag-src">Illustrative scenario</span></div>
              <h3>{selC.title}</h3>
              <p className="sc-pain">{selC.pain}</p>
              {sealed[selC.id] ? (
                <div className="sc-fix"><div className="eyebrow">What prevents it</div><h4>{selC.fix}</h4><p>{selC.body}</p>
                  <button className="btn sf small" onClick={() => nav(selC.route || `/mile/${selC.mile}`)}>{selC.mile ? `Try it at Mile ${selC.mile}` : 'See it on the map'} <Icon n="arrow" s={14} /></button>
                </div>
              ) : (
                <div className="sc-do">
                  <p><b>Trace the crack</b> with the sealant wand: press and drag along the dashed line.</p>
                  <div className="sc-prog"><i style={{ width: `${Math.round(((touched[selC.id] || []).filter(Boolean).length / geo[selC.id].pts.length) / .8 * 100)}%` }} /></div>
                  <button className="btn small" onClick={autoSeal}><Icon n="spark" s={14} /> Seal it for me</button>
                </div>
              )}
            </>
          ) : (
            <><div className="eyebrow">How to read the road</div><h3>Two lanes, one test section, five years.</h3><p className="muted">The top lane runs on notebooks, inboxes and memory. The bottom lane runs on one shared record. As the years pass, cracks open where knowledge leaks. Tap a yellow sign, then trace the crack to seal it.</p></>
          )}
        </div>
        <div className="crack-list">
          <div className="eyebrow">Cracks · {nSealed} of {CRACKS.length} sealed</div>
          <ol>{CRACKS.map((c) => <li key={c.id}><button className={`${sel === c.id ? 'on' : ''} ${sealed[c.id] ? 'ok' : t >= c.t ? 'open' : 'future'}`} onClick={() => { setPlaying(false); if (t < c.t) setT(c.t + .01); setSel(c.id) }}><span>{sealed[c.id] ? '✓' : t >= c.t ? '!' : '·'}</span>{c.title}</button></li>)}</ol>
          <p className="tag-src" style={{ display: 'inline-block' }}>{ROAD.placeNote}</p>
        </div>
      </section>
    </div>
  )
}
