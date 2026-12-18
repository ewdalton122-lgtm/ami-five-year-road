import { useStore } from '../store'

/** Procedural sound kit: no audio files. Off by default; follows the Sound toggle. */
class Sfx {
  ctx: AudioContext | null = null
  private loops = new Map<string, { stop: () => void }>()
  unlock() {
    try {
      if (!this.ctx) this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
      if (this.ctx.state === 'suspended') this.ctx.resume()
    } catch { /* no audio */ }
  }
  private on() { return useStore.getState().sound && !!this.ctx }
  private tone(freq: number, dur: number, delay = 0, type: OscillatorType = 'sine', vol = 0.12, slideTo?: number) {
    if (!this.on()) return
    const c = this.ctx!, t = c.currentTime + delay
    const o = c.createOscillator(), g = c.createGain()
    o.type = type; o.frequency.setValueAtTime(freq, t)
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur)
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.05)
  }
  private noise(dur: number, f0: number, f1: number, vol = 0.08, q = 1, delay = 0, type: BiquadFilterType = 'bandpass') {
    if (!this.on()) return
    const c = this.ctx!, t = c.currentTime + delay
    const buf = c.createBuffer(1, Math.max(1, c.sampleRate * dur), c.sampleRate), d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / d.length) * Math.PI)
    const s = c.createBufferSource(); s.buffer = buf
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur)
    const g = c.createGain(); g.gain.value = vol
    s.connect(f).connect(g).connect(c.destination); s.start(t)
  }
  /** continuous filtered noise (spray, sealant) until stopLoop(name) */
  loop(name: string, freq = 2600, vol = 0.05) {
    if (!this.on() || this.loops.has(name)) return
    const c = this.ctx!
    const buf = c.createBuffer(1, c.sampleRate * 1, c.sampleRate), d = buf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const s = c.createBufferSource(); s.buffer = buf; s.loop = true
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.7
    const g = c.createGain(); g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(vol, c.currentTime + 0.05)
    s.connect(f).connect(g).connect(c.destination); s.start()
    this.loops.set(name, { stop: () => { g.gain.linearRampToValueAtTime(0, c.currentTime + 0.08); s.stop(c.currentTime + 0.1) } })
  }
  stopLoop(name: string) { const l = this.loops.get(name); if (l) { l.stop(); this.loops.delete(name) } }
  click() { this.tone(1800, 0.05, 0, 'square', 0.03) }
  tick() { this.tone(1318.5, 0.12, 0, 'sine', 0.1); this.tone(1975.5, 0.18, 0.06, 'sine', 0.07) }
  pass() { this.tone(523.25, 0.25, 0, 'sine', 0.14); this.tone(659.25, 0.25, 0.09, 'sine', 0.14); this.tone(783.99, 0.45, 0.18, 'sine', 0.16) }
  beep() { this.tone(2093, 0.09, 0, 'square', 0.05); this.tone(2637, 0.12, 0.1, 'square', 0.05) }
  squelch() { this.noise(0.28, 900, 3200, 0.09, 0.6); this.tone(1100, 0.05, 0.26, 'square', 0.03) }
  rumble() { this.noise(0.9, 120, 60, 0.12, 0.8, 0, 'lowpass') }
  whoosh() { this.noise(0.5, 400, 3000, 0.07, 1) }
  printer() { for (let i = 0; i < 9; i++) this.noise(0.05, 1800, 1400, 0.06, 3, i * 0.075) }
  tear() { this.noise(0.22, 4000, 1200, 0.1, 0.5) }
  thud() { this.tone(110, 0.25, 0, 'sine', 0.3, 55); this.noise(0.12, 600, 200, 0.12, 0.7) }
  bell() { for (let i = 0; i < 4; i++) { this.tone(1046, 0.35, i * 0.42, 'triangle', 0.1); this.tone(1568, 0.25, i * 0.42, 'sine', 0.05) } }
  clunk() { this.tone(180, 0.12, 0, 'square', 0.08, 90); this.noise(0.06, 2000, 800, 0.06, 2) }
  alarm() { for (let i = 0; i < 3; i++) this.tone(880, 0.18, i * 0.3, 'sawtooth', 0.05, 660) }
  startup() { [261.6, 329.6, 392, 523.25, 659.25].forEach((f, i) => this.tone(f, 1.2, i * 0.16, 'triangle', 0.08)) }
}
export const sfx = new Sfx()

export function buzz(ms: number | number[] = 12) { try { navigator.vibrate?.(ms) } catch { /* noop */ } }
