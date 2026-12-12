import type { SongRepository } from '@domain'
import type { SongSummary } from '../dto'

export interface ListSongSummariesDeps {
  repo: SongRepository
}

export function createListSongSummaries({ repo }: ListSongSummariesDeps) {
  return async (): Promise<SongSummary[]> => {
    const songs = await repo.listSongs()

    return Promise.all(
      songs.map(async (song) => {
        const recordings = await repo.listRecordings(song.id)
        const recordedLineIds = new Set(
          recordings.flatMap((recording) =>
            recording.kind === 'user' && recording.scope.kind === 'line' ? [recording.scope.lineId] : [],
          ),
        )

        return {
          id: song.id,
          title: song.title,
          lineCount: song.lines.length,
          recordedLineCount: song.lines.filter((line) => recordedLineIds.has(line.id)).length,
          updatedAt: song.updatedAt,
        }
      }),
    )
  }
}

export type ListSongSummaries = ReturnType<typeof createListSongSummaries>
