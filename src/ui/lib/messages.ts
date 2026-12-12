import { DomainError, RecorderError, StorageError } from '@domain'

export function recorderErrorMessage(error: unknown): string {
  if (error instanceof RecorderError) return error.message
  if (error instanceof DomainError) return error.message
  return '录音失败，请重试。'
}

export function actionErrorMessage(error: unknown): string {
  if (error instanceof StorageError) return error.message
  if (error instanceof DomainError) return error.message
  return '操作失败，请重试。'
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function recordingDurationMs(recording: {
  durationMs: number
  referenceSync?: { vocalSkipMs: number }
}): number {
  return Math.max(0, recording.durationMs - (recording.referenceSync?.vocalSkipMs ?? 0))
}

export function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('zh-Hans', { month: 'short', day: 'numeric' }).format(timestamp)
}
