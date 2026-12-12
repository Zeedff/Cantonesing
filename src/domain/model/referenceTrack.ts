import type { Id } from './song'

export interface LineTiming {
  lineId: Id
  startMs: number
  endMs: number | null
}

export interface ReferenceTrack {
  songId: Id
  bytes: ArrayBuffer
  mimeType: string
  fileName: string
  durationMs: number | null
  sizeBytes: number
  lrcText?: string
  lineTimings: LineTiming[]
  unmatchedLrcCount: number
  createdAt: number
  updatedAt: number
  schemaVersion: 2
}
