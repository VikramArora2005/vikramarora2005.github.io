// Which film is open in the full-screen viewer. Synced to location.hash (#film-<slug>)
// so a film can be linked to directly.
import { useSyncExternalStore } from 'react'
import { allFilms } from '../content'

let current: string | null = null
let startAt = 0
export const getStartAt = () => startAt
let returnFocus: HTMLElement | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

const fromHash = () => {
  const h = window.location.hash.replace('#', '')
  if (!h.startsWith('film-')) return null
  const slug = h.slice(5)
  return allFilms.some((f) => f.slug === slug) ? slug : null
}

export function initViewer() {
  current = fromHash()
  window.addEventListener('hashchange', () => {
    const next = fromHash()
    if (next !== current) {
      current = next
      emit()
    }
  })
  if (current) emit()
}

export function openFilm(slug: string, at = 0) {
  returnFocus = document.activeElement as HTMLElement | null
  startAt = at
  current = slug
  try {
    history.replaceState(null, '', `#film-${slug}`)
  } catch {
    /* sandboxed */
  }
  emit()
}

export function closeFilm() {
  current = null
  try {
    history.replaceState(null, '', window.location.pathname + window.location.search)
  } catch {
    /* sandboxed */
  }
  emit()
  returnFocus?.focus?.({ preventScroll: true })
}

export function useOpenFilm() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => null,
  )
}
