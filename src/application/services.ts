import type {
  AudioPlayback,
  AudioRecorder,
  LayeredPlayback,
  LocalFilePicker,
  SpeechSettingsStore,
} from '@domain'
import type { DeleteReferenceTrack } from './referenceTracks/deleteReferenceTrack'
import type { GetReferenceTrack } from './referenceTracks/getReferenceTrack'
import type { ImportReferenceTrack } from './referenceTracks/importReferenceTrack'
import type { PronunciationService } from './pronunciation/getPronunciation'
import type { ClearSongRecordings } from './recordings/clearSongRecordings'
import type { DeleteRecording } from './recordings/deleteRecording'
import type { SaveLineRecording } from './recordings/saveLineRecording'
import type { SaveFullRecording } from './recordings/saveFullRecording'
import type { SaveReferenceFullRecording } from './recordings/saveReferenceFullRecording'
import type { ExportFullRecording } from './recordings/exportFullRecording'
import type { CreateSong } from './songs/createSong'
import type { DeleteSong } from './songs/deleteSong'
import type { GetStudyView } from './songs/getStudyView'
import type { ListSongSummaries } from './songs/listSongSummaries'
import type { UpdateSongLyrics } from './songs/updateSongLyrics'

export interface AppServices {
  listSongSummaries: ListSongSummaries
  createSong: CreateSong
  deleteSong: DeleteSong
  getStudyView: GetStudyView
  updateSongLyrics: UpdateSongLyrics
  saveLineRecording: SaveLineRecording
  saveFullRecording: SaveFullRecording
  saveReferenceFullRecording: SaveReferenceFullRecording
  exportFullRecording: ExportFullRecording
  deleteRecording: DeleteRecording
  clearSongRecordings: ClearSongRecordings
  importReferenceTrack: ImportReferenceTrack
  getReferenceTrack: GetReferenceTrack
  deleteReferenceTrack: DeleteReferenceTrack
  pronunciation: PronunciationService
  speechSettings: SpeechSettingsStore
  recorder: AudioRecorder
  playback: AudioPlayback
  referencePlayback: AudioPlayback
  layeredPlayback: LayeredPlayback
  pronunciationPlayback: AudioPlayback
  filePicker: LocalFilePicker
}
