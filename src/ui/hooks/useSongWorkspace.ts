import type { ReferenceTrack } from '@domain'
import { useOutletContext } from 'react-router-dom'
import type { ReferencePlaybackController } from './useReferencePlayback'

export interface SongWorkspaceContextValue {
  referencePlayback: ReferencePlaybackController
  track: ReferenceTrack | null
  setTrack: (track: ReferenceTrack | null) => void
  stopReference: () => void
}

export function useSongWorkspace(): SongWorkspaceContextValue {
  return useOutletContext<SongWorkspaceContextValue>()
}
