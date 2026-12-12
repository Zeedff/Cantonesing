import {
  annotateLine,
  NotFoundError,
  type Id,
  type PronunciationDictionary,
  type SongRepository,
} from '@domain'
import type { StudyView } from '../dto'

export interface GetStudyViewDeps {
  repo: SongRepository
  dictionary: PronunciationDictionary
}

export function createGetStudyView({ repo, dictionary }: GetStudyViewDeps) {
  return async (songId: Id): Promise<StudyView> => {
    const song = await repo.getSong(songId)
    if (!song) throw new NotFoundError('Song', songId)

    const [recordings, lines, hasReferenceTrack] = await Promise.all([
      repo.listRecordings(songId),
      Promise.all(
        song.lines.map(async (line) => {
          const readings = await dictionary.getReadings(line.text)
          return { line, annotation: annotateLine(line.text, readings, line.overrides) }
        }),
      ),
      repo.hasReferenceTrack(songId),
    ])

    const recordedLineIds = new Set(
      recordings.flatMap((recording) =>
        recording.kind === 'user' && recording.scope.kind === 'line' ? [recording.scope.lineId] : [],
      ),
    )

    return {
      song,
      lines,
      recordings,
      recordedLineCount: song.lines.filter((line) => recordedLineIds.has(line.id)).length,
      totalLineCount: song.lines.length,
      hasReferenceTrack,
    }
  }
}

export type GetStudyView = ReturnType<typeof createGetStudyView>
