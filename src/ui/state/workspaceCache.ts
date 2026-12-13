import type { StudyView } from '@application'
import type { Id, ReferenceTrack } from '@domain'

interface WorkspaceCacheEntry {
  songId: Id
  view?: StudyView
  track?: ReferenceTrack
  trackKnown: boolean
}

export interface CachedReferenceTrack {
  known: boolean
  track: ReferenceTrack | null
}

let entry: WorkspaceCacheEntry | null = null

function ensureEntry(songId: Id): WorkspaceCacheEntry {
  if (entry?.songId !== songId) {
    entry = { songId, trackKnown: false }
  }
  return entry
}

export function getCachedStudyView(songId: Id): StudyView | null {
  return entry?.songId === songId ? entry.view ?? null : null
}

export function setCachedStudyView(songId: Id, view: StudyView): void {
  ensureEntry(songId).view = view
}

export function getCachedReferenceTrack(songId: Id): CachedReferenceTrack {
  if (entry?.songId !== songId) return { known: false, track: null }
  return { known: entry.trackKnown, track: entry.track ?? null }
}

export function setCachedReferenceTrack(
  songId: Id,
  track: ReferenceTrack | null,
): void {
  const current = ensureEntry(songId)
  current.track = track ?? undefined
  current.trackKnown = true
}

export function clearWorkspaceCache(songId?: Id): void {
  if (songId === undefined || entry?.songId === songId) entry = null
}
