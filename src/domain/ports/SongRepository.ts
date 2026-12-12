import type { AnalysisRecord, Recording } from '../model/audio'
import type { Id, Song } from '../model/song'

export interface SongRepository {
  listSongs(): Promise<Song[]>
  getSong(id: Id): Promise<Song | null>
  saveSong(song: Song): Promise<void>
  deleteSong(id: Id): Promise<void>

  listRecordings(songId: Id): Promise<Recording[]>
  replaceRecording(next: Recording, previousId?: Id): Promise<void>
  deleteRecording(id: Id): Promise<void>

  putAnalysis(analysis: AnalysisRecord): Promise<void>
  listAnalyses(recordingId: Id): Promise<AnalysisRecord[]>
}
