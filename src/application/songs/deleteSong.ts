import type { Id, SongRepository } from '@domain'

export interface DeleteSongDeps {
  repo: SongRepository
}

export function createDeleteSong({ repo }: DeleteSongDeps) {
  return async (songId: Id): Promise<void> => {
    await repo.deleteSong(songId)
  }
}

export type DeleteSong = ReturnType<typeof createDeleteSong>
