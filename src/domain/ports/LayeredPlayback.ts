import type { PlaybackState, RecordedClip } from '../model/audio'

export interface PlaybackLayer {
  clip: RecordedClip
  startAtMs: number
}

export interface LayeredPlaybackRequest {
  vocal: PlaybackLayer
  backing?: PlaybackLayer
}

export interface LayeredPlaybackOptions {
  backingEnabled: boolean
  backingVolume: number
}

export interface LayeredProgress {
  currentTimeMs: number
  durationMs: number
  backingEnabled: boolean
  backingVolume: number
}

export interface LayeredPlayback {
  play(request: LayeredPlaybackRequest, options: LayeredPlaybackOptions): Promise<void>
  pause(): void
  resume(): Promise<void>
  seek(timeMs: number): void
  setBackingEnabled(enabled: boolean): void
  setBackingVolume(volume: number): void
  stop(): void
  getState(): PlaybackState
  getCurrentTimeMs(): number
  getDurationMs(): number
  subscribe(listener: (state: PlaybackState) => void): () => void
  subscribeProgress(listener: (progress: LayeredProgress) => void): () => void
}
