import type { AnalysisRecord, Id, Recording, Song, SongRepository } from '@domain'

export class InMemorySongRepository implements SongRepository {
  private readonly songs = new Map<Id, Song>()
  private readonly recordings = new Map<Id, Recording>()
  private readonly analyses = new Map<Id, AnalysisRecord>()

  async listSongs(): Promise<Song[]> {
    return [...this.songs.values()].sort((a, b) => b.updatedAt - a.updatedAt)
  }

  async getSong(id: Id): Promise<Song | null> {
    return this.songs.get(id) ?? null
  }

  async saveSong(song: Song): Promise<void> {
    this.songs.set(song.id, song)
  }

  async deleteSong(id: Id): Promise<void> {
    this.songs.delete(id)

    for (const [recordingId, recording] of this.recordings) {
      if (recording.songId !== id) continue
      this.recordings.delete(recordingId)
      this.deleteAnalysesFor(recordingId)
    }
  }

  async listRecordings(songId: Id): Promise<Recording[]> {
    return [...this.recordings.values()]
      .filter((recording) => recording.songId === songId)
      .sort((a, b) => a.createdAt - b.createdAt)
  }

  async replaceRecording(next: Recording, previousId?: Id): Promise<void> {
    if (previousId) {
      this.recordings.delete(previousId)
      this.deleteAnalysesFor(previousId)
    }
    this.recordings.set(next.id, next)
  }

  async deleteRecording(id: Id): Promise<void> {
    this.recordings.delete(id)
    this.deleteAnalysesFor(id)
  }

  async putAnalysis(analysis: AnalysisRecord): Promise<void> {
    this.analyses.set(analysis.id, analysis)
  }

  async listAnalyses(recordingId: Id): Promise<AnalysisRecord[]> {
    return [...this.analyses.values()].filter((analysis) => analysis.recordingId === recordingId)
  }

  private deleteAnalysesFor(recordingId: Id): void {
    for (const [analysisId, analysis] of this.analyses) {
      if (analysis.recordingId === recordingId) this.analyses.delete(analysisId)
    }
  }
}
