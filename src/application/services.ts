import type { AudioPlayback, AudioRecorder } from '@domain'
import type { DeleteRecording } from './recordings/deleteRecording'
import type { SaveLineRecording } from './recordings/saveLineRecording'
import type { CreateSong } from './songs/createSong'
import type { DeleteSong } from './songs/deleteSong'
import type { GetStudyView } from './songs/getStudyView'
import type { ListSongSummaries } from './songs/listSongSummaries'

export interface AppServices {
  listSongSummaries: ListSongSummaries
  createSong: CreateSong
  deleteSong: DeleteSong
  getStudyView: GetStudyView
  saveLineRecording: SaveLineRecording
  deleteRecording: DeleteRecording
  recorder: AudioRecorder
  playback: AudioPlayback
}
