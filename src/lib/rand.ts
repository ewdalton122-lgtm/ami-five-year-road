export function rng(seed = 1) {
  let s = seed >>> 0
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

/** A wandering crack polyline from (x0,y0) heading roughly along angle a. */
export function crackPath(r: () => number, x0: number, y0: number, len: number, a: number, jag = 0.5, seg = 14) {
  const pts: [number, number][] = [[x0, y0]]
  let x = x0, y = y0, ang = a
  const n = Math.max(3, Math.round(len / seg))
  for (let i = 0; i < n; i++) {
    ang += (r() - 0.5) * jag
    x += Math.cos(ang) * seg * (0.6 + r() * 0.8); y += Math.sin(ang) * seg * (0.6 + r() * 0.8)
    pts.push([x, y])
  }
  return pts
}
export const toD = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')

/** Alligator (fatigue) cracking: a cluster of short connected polygons. */
export function alligator(r: () => number, cx: number, cy: number, w: number, h: number, cells = 7) {
  const paths: [number, number][][] = []
  const pts: [number, number][] = []
  for (let i = 0; i < cells * cells * 0.7; i++) pts.push([cx + (r() - .5) * w, cy + (r() - .5) * h])
  for (const p of pts) {
    const near = pts.filter((q) => q !== p).sort((a, b) => (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2 - ((b[0] - p[0]) ** 2 + (b[1] - p[1]) ** 2)).slice(0, 2)
    for (const q of near) paths.push([p, [(p[0] + q[0]) / 2 + (r() - .5) * 6, (p[1] + q[1]) / 2 + (r() - .5) * 6], q])
  }
  return paths
}
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export function mix(c1: string, c2: string, t: number) {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))
  const a = p(c1), b = p(c2)
  return '#' + a.map((v, i) => Math.round(lerp(v, b[i], t)).toString(16).padStart(2, '0')).join('')
}
