import { NotFoundError, type Id, type ReferenceTrack, type SongRepository } from '@domain'

export interface GetReferenceTrackDeps {
  repo: SongRepository
}

export function createGetReferenceTrack({ repo }: GetReferenceTrackDeps) {
  return async (songId: Id): Promise<ReferenceTrack | null> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)
    return repo.getReferenceTrack(songId)
  }
}

export type GetReferenceTrack = ReturnType<typeof createGetReferenceTrack>
