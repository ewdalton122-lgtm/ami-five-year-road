import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type LensId = 'leadership' | 'sales' | 'field' | 'it' | 'finance'

type State = {
  lens: LensId | null
  sound: boolean
  done: Record<string, true>          // progress items (see content/site.ts METER)
  sealed: Record<string, true>        // road cracks sealed
  year: number                        // 0..5 on the Five-Year Road
  renewed: boolean                    // cold open completed
  setLens: (l: LensId) => void
  setSound: (v: boolean) => void
  markDone: (id: string) => boolean   // returns true if newly done
  seal: (id: string) => boolean
  setYear: (y: number) => void
  setRenewed: (v: boolean) => void
  resetAll: () => void
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      lens: null,
      sound: false,
      done: {},
      sealed: {},
      year: 0,
      renewed: false,
      setLens: (lens) => set({ lens }),
      setSound: (sound) => set({ sound }),
      markDone: (id) => { if (get().done[id]) return false; set({ done: { ...get().done, [id]: true } }); return true },
      seal: (id) => { if (get().sealed[id]) return false; set({ sealed: { ...get().sealed, [id]: true } }); return true },
      setYear: (year) => set({ year: Math.max(0, Math.min(5, year)) }),
      setRenewed: (renewed) => set({ renewed }),
      resetAll: () => set({ done: {}, sealed: {}, year: 0, renewed: false }),
    }),
    { name: 'ami-five-year-road', partialize: (s) => ({ lens: s.lens, sound: s.sound, done: s.done, sealed: s.sealed, year: s.year, renewed: s.renewed }) },
  ),
)

/* ---------- ephemeral UI bus (toasts) ---------- */
type Toast = { id: number; text: string }
type UI = { toasts: Toast[]; toast: (t: string) => void; presenting: boolean; setPresenting: (v: boolean) => void; gated: any | null; setGated: (g: any) => void }
let tid = 0
export const useUI = create<UI>((set, get) => ({
  toasts: [],
  toast: (text) => { const id = ++tid; set({ toasts: [...get().toasts, { id, text }] }); setTimeout(() => set({ toasts: get().toasts.filter((x) => x.id !== id) }), 2800) },
  presenting: false,
  setPresenting: (presenting) => set({ presenting }),
  gated: null,
  setGated: (gated) => set({ gated }),
}))
