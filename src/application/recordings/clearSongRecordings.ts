import { NotFoundError, type Id, type SongRepository } from '@domain'

export interface ClearSongRecordingsDeps {
  repo: SongRepository
}

export function createClearSongRecordings({ repo }: ClearSongRecordingsDeps) {
  return async (songId: Id): Promise<void> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)
    await repo.deleteRecordingsForSong(songId)
  }
}

export type ClearSongRecordings = ReturnType<typeof createClearSongRecordings>
