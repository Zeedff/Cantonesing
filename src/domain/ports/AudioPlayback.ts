import type { PlaybackState, RecordedClip } from '../model/audio'

export interface AudioPlayback {
  play(clip: RecordedClip, options?: { playbackRate?: number }): Promise<void>
  stop(): void
  getState(): PlaybackState
  subscribe(listener: (state: PlaybackState) => void): () => void
}
