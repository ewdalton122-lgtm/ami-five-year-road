// Encrypts src/gated/gated.json → public/gated.enc.json (AES-256-GCM, PBKDF2-SHA256 key).
// Usage: AMI_SITE_PASSCODE=... node scripts/seal.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { webcrypto as crypto } from 'node:crypto'
const pass = process.env.AMI_SITE_PASSCODE
if (!pass || pass.length < 6) { console.error('Set AMI_SITE_PASSCODE (6+ characters).'); process.exit(1) }
if (!existsSync('src/gated/gated.json')) { console.error('src/gated/gated.json is missing (it is not in git; restore it from the private backup).'); process.exit(1) }
const ITER = 310000
const enc = new TextEncoder()
const salt = crypto.getRandomValues(new Uint8Array(16))
const iv = crypto.getRandomValues(new Uint8Array(12))
const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey'])
const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt'])
const plain = readFileSync('src/gated/gated.json')
JSON.parse(plain.toString()) // validate
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain))
const b64 = (u) => Buffer.from(u).toString('base64')
writeFileSync('public/gated.enc.json', JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iter: ITER, alg: 'AES-256-GCM', salt: b64(salt), iv: b64(iv), ct: b64(ct) }))
console.log(`Sealed ${plain.length} bytes → public/gated.enc.json`)
