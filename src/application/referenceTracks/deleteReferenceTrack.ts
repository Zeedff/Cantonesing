import { NotFoundError, type Id, type SongRepository } from '@domain'

export interface DeleteReferenceTrackDeps {
  repo: SongRepository
}

export function createDeleteReferenceTrack({ repo }: DeleteReferenceTrackDeps) {
  return async (songId: Id): Promise<void> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)
    await repo.deleteReferenceTrack(songId)
  }
}

export type DeleteReferenceTrack = ReturnType<typeof createDeleteReferenceTrack>
