import {
  NotFoundError,
  type Clock,
  type Id,
  type IdGenerator,
  type RecordedClip,
  type Recording,
  type SongRepository,
} from '@domain'

export interface SaveFullRecordingDeps {
  repo: SongRepository
  ids: IdGenerator
  clock: Clock
}

export interface SaveFullRecordingInput {
  songId: Id
  clip: RecordedClip
  previousId?: Id
}

export function createSaveFullRecording({ repo, ids, clock }: SaveFullRecordingDeps) {
  return async ({ songId, clip, previousId }: SaveFullRecordingInput): Promise<Recording> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)

    const now = clock.now()
    const recording: Recording = {
      ...clip,
      id: ids.newId(),
      songId,
      kind: 'user',
      scope: { kind: 'full' },
      sizeBytes: clip.bytes.byteLength,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    }

    await repo.replaceRecording(recording, previousId)
    return recording
  }
}

export type SaveFullRecording = ReturnType<typeof createSaveFullRecording>
