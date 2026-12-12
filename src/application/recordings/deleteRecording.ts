import type { Id, SongRepository } from '@domain'

export interface DeleteRecordingDeps {
  repo: SongRepository
}

export function createDeleteRecording({ repo }: DeleteRecordingDeps) {
  return async (recordingId: Id): Promise<void> => {
    await repo.deleteRecording(recordingId)
  }
}

export type DeleteRecording = ReturnType<typeof createDeleteRecording>
