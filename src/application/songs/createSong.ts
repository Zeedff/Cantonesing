import {
  parseLyrics,
  ValidationError,
  type Clock,
  type CreateSongInput,
  type IdGenerator,
  type Song,
  type SongRepository,
} from '@domain'

export interface CreateSongDeps {
  repo: SongRepository
  ids: IdGenerator
  clock: Clock
}

export function createCreateSong({ repo, ids, clock }: CreateSongDeps) {
  return async (input: CreateSongInput): Promise<Song> => {
    const title = input.title.trim()
    if (!title) throw new ValidationError('歌曲标题不能为空')

    const lines = parseLyrics(input.lyricsText, ids)
    const now = clock.now()
    const song: Song = {
      id: ids.newId(),
      title,
      lyricsText: input.lyricsText,
      lines,
      createdAt: now,
      updatedAt: now,
    }

    await repo.saveSong(song)
    return song
  }
}

export type CreateSong = ReturnType<typeof createCreateSong>
