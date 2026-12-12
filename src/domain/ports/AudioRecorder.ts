import type { RecordedClip } from '../model/audio'

export interface RecordingOptions {
  maxDurationMs?: number
  onLevel?: (level: number) => void
  onElapsed?: (elapsedMs: number) => void
  onAutoStop?: (clip: RecordedClip) => void
}

export interface AudioRecorder {
  start(options?: RecordingOptions): Promise<void>
  stop(): Promise<RecordedClip>
  cancel(): void
}
