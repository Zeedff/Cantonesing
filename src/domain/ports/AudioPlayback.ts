import type { PlaybackState, RecordedClip } from '../model/audio'

export interface PlaybackProgress {
  currentTimeMs: number
  durationMs: number | null
}

export interface AudioPlayback {
  load(clip: RecordedClip): Promise<void>
  play(
    clip: RecordedClip,
    options?: { playbackRate?: number; startAtMs?: number },
  ): Promise<void>
  pause(): void
  resume(): Promise<void>
  seek(timeMs: number): void
  stop(): void
  getState(): PlaybackState
  getCurrentTimeMs(): number
  getDurationMs(): number | null
  subscribe(listener: (state: PlaybackState) => void): () => void
  subscribeProgress(listener: (progress: PlaybackProgress) => void): () => void
}
