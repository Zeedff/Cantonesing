import type { Id } from './song'

export type RecordingKind = 'user' | 'reference'

export type RecordingScope =
  | { kind: 'line'; lineId: Id }
  | { kind: 'full'; lineRange?: { startLineId: Id; endLineId: Id } }
  | { kind: 'reference-full' }

export interface ReferenceSync {
  startMs: number
  vocalSkipMs: number
  referenceTrackUpdatedAt: number
}

export interface RecordedClip {
  bytes: ArrayBuffer
  mimeType: string
  durationMs: number
  sampleRate: number | null
  channelCount: number | null
  autoStopped?: boolean
}

export interface Recording extends RecordedClip {
  id: Id
  songId: Id
  kind: RecordingKind
  scope: RecordingScope
  sizeBytes: number
  createdAt: number
  updatedAt: number
  referenceSync?: ReferenceSync
  schemaVersion: 1
}

export type PlaybackState = 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'ended' | 'error'

export interface PitchFrame {
  timeMs: number
  f0Hz: number | null
  confidence: number
}

export interface PitchContour {
  frames: PitchFrame[]
  sampleRate: number
  algorithm: string
}

export interface AnalysisRecord {
  id: Id
  recordingId: Id
  kind: 'pitch' | 'pitch-comparison'
  algorithm: string
  createdAt: number
  schemaVersion: 1
}
