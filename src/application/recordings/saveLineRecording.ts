import {
  NotFoundError,
  type Clock,
  type Id,
  type IdGenerator,
  type RecordedClip,
  type Recording,
  type SongRepository,
} from '@domain'

export interface SaveLineRecordingDeps {
  repo: SongRepository
  ids: IdGenerator
  clock: Clock
}

export interface SaveLineRecordingInput {
  songId: Id
  lineId: Id
  clip: RecordedClip
  previousId?: Id
}

export function createSaveLineRecording({ repo, ids, clock }: SaveLineRecordingDeps) {
  return async ({ songId, lineId, clip, previousId }: SaveLineRecordingInput): Promise<Recording> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)
    if (!song.lines.some((line) => line.id === lineId)) throw new NotFoundError('LyricLine', lineId)

    const now = clock.now()
    const recording: Recording = {
      ...clip,
      id: ids.newId(),
      songId,
      kind: 'user',
      scope: { kind: 'line', lineId },
      sizeBytes: clip.bytes.byteLength,
      createdAt: now,
      updatedAt: now,
      schemaVersion: 1,
    }

    await repo.replaceRecording(recording, previousId)
    return recording
  }
}

export type SaveLineRecording = ReturnType<typeof createSaveLineRecording>
