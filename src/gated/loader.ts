import { useUI } from '../store'

const KEY = 'ami-scale-house'
const b = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))

/** Decrypts the sealed RFP layer in the browser. Plaintext never ships in the JS bundle. */
export async function unlock(pass: string): Promise<boolean> {
  try {
    const res = await fetch('./gated.enc.json', { cache: 'no-store' })
    if (!res.ok) return false
    const box = await res.json()
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey'])
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(box.salt), iterations: box.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(box.iv) }, key, b(box.ct))
    const data = JSON.parse(new TextDecoder().decode(plain))
    useUI.getState().setGated(data)
    try { sessionStorage.setItem(KEY, pass) } catch { /* private mode */ }
    return true
  } catch { return false }
}
export function lock() { try { sessionStorage.removeItem(KEY) } catch { /* */ } useUI.getState().setGated(null) }
/** Session restore, or a magic link: #/scale-house?k=<passcode> (the fragment never reaches a server). */
export async function autoUnlock() {
  if (useUI.getState().gated) return
  const m = location.hash.match(/[?&]k=([^&]+)/)
  let pass: string | null = m ? decodeURIComponent(m[1]) : null
  if (!pass) { try { pass = sessionStorage.getItem(KEY) } catch { pass = null } }
  if (pass) {
    const ok = await unlock(pass)
    if (m) history.replaceState(null, '', location.pathname + location.search + location.hash.replace(/[?&]k=[^&]+/, ''))
    return ok
  }
  return false
}
