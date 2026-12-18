import { lazy, type ComponentType } from 'react'
/** lazy() that reloads once if a chunk is missing (e.g., the site was redeployed while the page was open). */
export function lazyRetry<T extends ComponentType<any>>(fn: () => Promise<{ default: T }>) {
  return lazy(() => fn().then((m) => { sessionStorage.removeItem('ami-chunk-retry'); return m }).catch((e) => {
    if (!sessionStorage.getItem('ami-chunk-retry')) { sessionStorage.setItem('ami-chunk-retry', '1'); location.reload(); return new Promise<{ default: T }>(() => {}) }
    throw e
  }))
}
