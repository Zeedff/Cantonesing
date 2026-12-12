import type { FileSaver, Recording } from '@domain'

const INVALID_FILENAME = /[\\/:*?"<>|：？＊｜＜＞＂]/g

function extensionFor(mimeType: string): string {
  const type = mimeType.toLowerCase()
  if (type.startsWith('audio/webm')) return 'webm'
  if (type.startsWith('audio/ogg')) return 'ogg'
  if (type.startsWith('audio/mp4')) return 'm4a'
  if (type.startsWith('audio/mpeg')) return 'mp3'
  if (type.startsWith('audio/wav')) return 'wav'
  return 'webm'
}

export function buildRecordingFileName(songTitle: string, mimeType: string): string {
  const cleaned = Array.from(songTitle.replace(INVALID_FILENAME, '_'), (char) =>
    (char.codePointAt(0) ?? 0) < 32 ? '_' : char,
  ).join('')
  const base = cleaned.trim().slice(0, 80) || 'cantonesing'
  return `${base}-整段录音.${extensionFor(mimeType)}`
}

export interface ExportFullRecordingDeps {
  fileSaver: FileSaver
}

export function createExportFullRecording({ fileSaver }: ExportFullRecordingDeps) {
  return (songTitle: string, recording: Recording): string => {
    const name = buildRecordingFileName(songTitle, recording.mimeType)
    fileSaver.saveFile({ name, mimeType: recording.mimeType, bytes: recording.bytes })
    return name
  }
}

export type ExportFullRecording = ReturnType<typeof createExportFullRecording>
