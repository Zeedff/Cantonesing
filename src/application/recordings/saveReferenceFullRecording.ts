import {
  NotFoundError,
  type Clock,
  type Id,
  type IdGenerator,
  type RecordedClip,
  type Recording,
  type ReferenceSync,
  type SongRepository,
} from '@domain'

export interface SaveReferenceFullRecordingDeps {
  repo: SongRepository
  ids: IdGenerator
  clock: Clock
}

export interface SaveReferenceFullRecordingInput {
  songId: Id
  clip: RecordedClip
  referenceSync: ReferenceSync
  previousId?: Id
}

export function createSaveReferenceFullRecording({ repo, ids, clock }: SaveReferenceFullRecordingDeps) {
  return async ({
    songId,
    clip,
    referenceSync,
    previousId,
  }: SaveReferenceFullRecordingInput): Promise<Recording> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)

    const now = clock.now()
    const recording: Recording = {
      ...clip,
      id: ids.newId(),
      songId,
      kind: 'user',
      scope: { kind: 'reference-full' },
      sizeBytes: clip.bytes.byteLength,
      createdAt: now,
      updatedAt: now,
      referenceSync,
      schemaVersion: 1,
    }

    await repo.replaceRecording(recording, previousId)
    return recording
  }
}

export type SaveReferenceFullRecording = ReturnType<typeof createSaveReferenceFullRecording>
