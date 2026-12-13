import {
  alignLrcToLyricLines,
  NotFoundError,
  parseLrc,
  ValidationError,
  type Id,
  type IdGenerator,
  type ReferenceTrack,
  type SongRepository,
  type Clock,
} from '@domain'

const MAX_AUDIO_BYTES = 100 * 1024 * 1024
const MAX_LRC_BYTES = 2 * 1024 * 1024

export interface ReferenceAudioInput {
  fileName: string
  mimeType: string
  sizeBytes: number
  bytes: ArrayBuffer
}

export interface ImportReferenceTrackInput {
  songId: Id
  audio: ReferenceAudioInput
  lrcText?: string
}

export interface ImportReferenceTrackResult {
  track: ReferenceTrack
  unmatchedLrcCount: number
  unmatchedSongCount: number
  lyricsImported: boolean
}

export interface ImportReferenceTrackDeps {
  repo: SongRepository
  ids: IdGenerator
  clock: Clock
}

export function createImportReferenceTrack({ repo, ids, clock }: ImportReferenceTrackDeps) {
  return async ({
    songId,
    audio,
    lrcText,
  }: ImportReferenceTrackInput): Promise<ImportReferenceTrackResult> => {
    let song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)

    if (!audio.fileName.trim()) throw new ValidationError('音频文件缺少文件名。')
    if (!audio.mimeType.startsWith('audio/')) {
      throw new ValidationError('请选择音频文件（如 MP3、M4A、OGG、WAV）。')
    }
    if (audio.bytes.byteLength === 0) throw new ValidationError('音频文件是空的。')
    if (audio.bytes.byteLength > MAX_AUDIO_BYTES) {
      throw new ValidationError('音频文件超过 100 MB，请选择更小的文件。')
    }

    const normalizedLrc = lrcText?.trim() ? lrcText : undefined
    if (normalizedLrc && new TextEncoder().encode(normalizedLrc).byteLength > MAX_LRC_BYTES) {
      throw new ValidationError('LRC 文件超过 2 MB，请检查文件。')
    }

    let lineTimings: ReferenceTrack['lineTimings'] = []
    let unmatchedLrcCount = 0
    let unmatchedSongCount = song.lines.length
    let lyricsImported = false

    if (normalizedLrc) {
      const parsed = parseLrc(normalizedLrc)
      if (parsed.lines.length === 0) {
        throw new ValidationError('LRC 中没有可识别的时间戳，请检查文件格式。')
      }

      if (song.lines.length === 0) {
        const lyricsText = parsed.lines.map((line) => line.text).join('\n')
        const lines = lyricsText
          .split('\n')
          .map((text, index) => ({ id: ids.newId(), index, text }))
        song = { ...song, lyricsText, lines, updatedAt: clock.now() }
        await repo.saveSong(song)
        lyricsImported = true
      }

      const alignment = alignLrcToLyricLines(song.lines, parsed.lines)
      lineTimings = alignment.timings
      unmatchedLrcCount = alignment.unmatchedLrcCount
      unmatchedSongCount = alignment.unmatchedSongCount
    }

    const existing = await repo.getReferenceTrack(songId)
    const now = clock.now()
    const track: ReferenceTrack = {
      songId,
      bytes: audio.bytes,
      mimeType: audio.mimeType,
      fileName: audio.fileName.trim(),
      durationMs: null,
      sizeBytes: audio.bytes.byteLength,
      ...(normalizedLrc ? { lrcText: normalizedLrc } : {}),
      lineTimings,
      unmatchedLrcCount,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      schemaVersion: 2,
    }

    await repo.putReferenceTrack(track)
    return { track, unmatchedLrcCount, unmatchedSongCount, lyricsImported }
  }
}

export type ImportReferenceTrack = ReturnType<typeof createImportReferenceTrack>
