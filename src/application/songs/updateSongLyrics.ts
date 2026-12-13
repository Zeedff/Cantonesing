import {
  alignLrcToLyricLines,
  NotFoundError,
  parseLrc,
  parseLyrics,
  type Clock,
  type Id,
  type IdGenerator,
  type ReferenceTrack,
  type Song,
  type SongRepository,
} from '@domain'

export interface UpdateSongLyricsInput {
  songId: Id
  lyricsText: string
}

export interface UpdateSongLyricsDeps {
  repo: SongRepository
  ids: IdGenerator
  clock: Clock
}

export function createUpdateSongLyrics({ repo, ids, clock }: UpdateSongLyricsDeps) {
  return async ({
    songId,
    lyricsText,
  }: UpdateSongLyricsInput): Promise<{ song: Song; track: ReferenceTrack | null }> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)

    const lines = parseLyrics(lyricsText, ids)
    const now = clock.now()
    const nextSong = {
      ...song,
      lyricsText,
      lines,
      updatedAt: now,
    }
    await repo.saveSong(nextSong)

    const existingTrack = await repo.getReferenceTrack(songId)
    if (!existingTrack?.lrcText) return { song: nextSong, track: existingTrack }

    const parsed = parseLrc(existingTrack.lrcText)
    const alignment = alignLrcToLyricLines(lines, parsed.lines)
    const nextTrack: ReferenceTrack = {
      ...existingTrack,
      lineTimings: alignment.timings,
      unmatchedLrcCount: alignment.unmatchedLrcCount,
      updatedAt: now,
    }
    await repo.putReferenceTrack(nextTrack)
    return { song: nextSong, track: nextTrack }
  }
}

export type UpdateSongLyrics = ReturnType<typeof createUpdateSongLyrics>
