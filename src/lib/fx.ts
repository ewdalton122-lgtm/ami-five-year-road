/* Particle bursts on a fixed full-screen canvas: aggregate chips, sparks, steam, confetti in AMI colors. */
export const REDUCED = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

type P = { x: number; y: number; vx: number; vy: number; g: number; r: number; life: number; max: number; c: string; kind: 'chip' | 'dot' | 'steam' | 'spark'; rot: number; vr: number }
let parts: P[] = []
let running = false
const cv = () => document.getElementById('fx') as HTMLCanvasElement | null

function resize() {
  const c = cv(); if (!c) return
  const dpr = Math.min(devicePixelRatio || 1, 2)
  c.width = innerWidth * dpr; c.height = innerHeight * dpr
  c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0)
}
if (typeof window !== 'undefined') addEventListener('resize', resize)

function loop() {
  const c = cv(); if (!c) { running = false; return }
  const ctx = c.getContext('2d')!
  ctx.clearRect(0, 0, innerWidth, innerHeight)
  parts = parts.filter((p) => p.life > 0)
  for (const p of parts) {
    p.life -= 1; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.985; p.rot += p.vr
    const a = Math.min(1, p.life / 25) * (p.kind === 'steam' ? 0.35 : 1)
    ctx.globalAlpha = a; ctx.fillStyle = p.c
    if (p.kind === 'chip') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.moveTo(-p.r, -p.r * .4); ctx.lineTo(p.r * .6, -p.r * .7); ctx.lineTo(p.r, p.r * .5); ctx.lineTo(-p.r * .3, p.r * .8); ctx.closePath(); ctx.fill(); ctx.restore() }
    else if (p.kind === 'steam') { const r = p.r * (1 + (p.max - p.life) / 25); ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill() }
    else if (p.kind === 'spark') { ctx.fillRect(p.x, p.y, 2, 2) }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * .5, 0, Math.PI * 2); ctx.fill() }
  }
  ctx.globalAlpha = 1
  if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight) }
}
function kick() { const c = cv(); if (c && !c.width) resize(); if (!running) { running = true; requestAnimationFrame(loop) } }
function at(x: number | Element, y?: number): [number, number] {
  if (typeof x !== 'number') { const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }
  return [x, y || 0]
}
const PAL = ['#FFC423', '#FFFFFF', '#8A8F94', '#323E49', '#FFE9A8']

export function burst(x: number | Element | null, y?: number, n = 36, spread = 1) {
  if (REDUCED || x == null) return
  const [px, py] = at(x, y)
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 6) * spread
    parts.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, g: 0.16, r: 3 + Math.random() * 6, life: 40 + Math.random() * 40, max: 80, c: PAL[i % PAL.length], kind: Math.random() > .4 ? 'chip' : 'dot', rot: Math.random() * 3, vr: (Math.random() - .5) * .3 })
  }
  kick()
}
export function steam(x: number, y: number, n = 3) {
  if (REDUCED) return
  for (let i = 0; i < n; i++) parts.push({ x: x + (Math.random() - .5) * 30, y, vx: (Math.random() - .5) * .6, vy: -0.6 - Math.random() * .9, g: -0.005, r: 6 + Math.random() * 8, life: 40 + Math.random() * 30, max: 70, c: '#E8ECEF', kind: 'steam', rot: 0, vr: 0 })
  kick()
}
export function sparks(x: number, y: number, n = 14) {
  if (REDUCED) return
  for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 1.6, v = 2 + Math.random() * 5; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.2, r: 2, life: 20 + Math.random() * 20, max: 40, c: Math.random() > .5 ? '#FFC423' : '#FFF3C4', kind: 'spark', rot: 0, vr: 0 }) }
  kick()
}
export function celebrate() {
  const w = innerWidth, h = innerHeight
  ;[[.25, .4], [.5, .3], [.75, .4], [.4, .62], [.6, .62]].forEach(([fx, fy], i) => setTimeout(() => burst(w * fx, h * fy, 48, 1.3), i * 160))
}
