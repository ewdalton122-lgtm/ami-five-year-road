import { useStore, useUI } from '../store'
import { METER, CRACK_PTS } from '../content/site'
import { burst, celebrate } from '../lib/fx'
import { sfx, buzz } from '../ui/sound'

export function conditionOf(done: Record<string, true>, sealed: Record<string, true>) {
  let p = 0
  for (const m of METER) if (done[m.id]) p += m.pts
  p += Object.keys(sealed).length * CRACK_PTS
  return Math.min(100, p)
}
export function useCondition() {
  const done = useStore((s) => s.done)
  const sealed = useStore((s) => s.sealed)
  return conditionOf(done, sealed)
}

/** Mark a progress item complete: toast, burst, chime. Celebrates at 100. */
export function complete(id: string, el?: Element | null) {
  const st = useStore.getState()
  const before = conditionOf(st.done, st.sealed)
  if (!st.markDone(id)) return
  const item = METER.find((m) => m.id === id)
  if (item) useUI.getState().toast(`${item.label}  ·  +${item.pts}`)
  sfx.tick(); buzz(20)
  if (el) burst(el, undefined, 30)
  const after = conditionOf(useStore.getState().done, useStore.getState().sealed)
  if (before < 100 && after >= 100) setTimeout(() => { celebrate(); sfx.startup(); useUI.getState().toast('Condition index 100 · the road is specified') }, 700)
}
export function sealCrack(id: string, label: string, el?: Element | null) {
  const st = useStore.getState()
  const before = conditionOf(st.done, st.sealed)
  if (!st.seal(id)) return
  useUI.getState().toast(`Sealed: ${label}  ·  +${CRACK_PTS}`)
  sfx.tick(); buzz(20)
  if (el) burst(el, undefined, 24)
  const after = conditionOf(useStore.getState().done, useStore.getState().sealed)
  if (before < 100 && after >= 100) setTimeout(() => { celebrate(); sfx.startup() }, 700)
}
