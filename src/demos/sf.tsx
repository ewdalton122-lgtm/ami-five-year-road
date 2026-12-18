import type { ReactNode } from 'react'
import { Icon } from '../ui/icons'

/** Lightweight Lightning-style mockups. Illustrative UI, not product screenshots. */
export function SfWindow({ title, children, tab }: { title: string; children: ReactNode; tab?: string }) {
  return (
    <div className="sfw">
      <div className="sfw-bar"><span className="sfw-cloud">☁</span><b>AMI Sales</b><span className="sfw-tab">{tab || title}</span><span className="sfw-search">Search…</span></div>
      <div className="sfw-body">{children}</div>
      <div className="sfw-foot">Illustrative demo data</div>
    </div>
  )
}

export function SfPhone({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="sfp">
      <div className="sfp-notch" />
      <div className="sfp-top"><span>9:41</span><span>▮▮▮ LTE</span></div>
      <div className="sfp-h"><Icon n="back" s={14} /><b>{title}</b><span /></div>
      <div className="sfp-body">{children}</div>
      <div className="sfp-foot">Illustrative demo data</div>
    </div>
  )
}

export function SfHeader({ icon = 'A', color = '#5867E8', kind, title, sub }: { icon?: string; color?: string; kind: string; title: string; sub?: string }) {
  return (
    <div className="sfh">
      <span className="sfh-ic" style={{ background: color }}>{icon}</span>
      <div><span className="sfh-k">{kind}</span><b>{title}</b>{sub && <span className="sfh-s">{sub}</span>}</div>
    </div>
  )
}

export function SfPath({ stages, at }: { stages: string[]; at: number }) {
  return (
    <ol className="sfpath">
      {stages.map((s, k) => <li key={s} className={k < at ? 'done' : k === at ? 'cur' : ''}><span>{k < at ? '✓' : s}</span></li>)}
    </ol>
  )
}

export function SfFields({ rows }: { rows: [string, ReactNode, boolean?][] }) {
  return (
    <div className="sff">
      {rows.map(([l, v, flash]) => (
        <div key={l} className={`sff-r ${flash ? 'flash' : ''} ${v === '—' || v == null ? 'empty' : ''}`}><span>{l}</span><b>{v ?? '—'}</b></div>
      ))}
    </div>
  )
}

export function SfFeed({ items }: { items: { icon?: string; text: ReactNode; when?: string; tone?: 'sf' | 'ok' | 'warn' }[] }) {
  return (
    <ul className="sffeed">
      {items.map((it, k) => (
        <li key={k} className={it.tone || ''}><span className="sffeed-ic"><Icon n={it.icon || 'check'} s={12} /></span><div>{it.text}{it.when && <em>{it.when}</em>}</div></li>
      ))}
    </ul>
  )
}

export function Toast({ children }: { children: ReactNode }) { return <div className="sft">{children}</div> }
