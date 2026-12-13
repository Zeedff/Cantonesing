import {
  createCreateSong,
  createClearSongRecordings,
  createDeleteRecording,
  createDeleteSong,
  createGetStudyView,
  createDeleteReferenceTrack,
  createGetReferenceTrack,
  createImportReferenceTrack,
  createListSongSummaries,
  createExportFullRecording,
  createPronunciationService,
  createSaveFullRecording,
  createSaveReferenceFullRecording,
  createSaveLineRecording,
  createUpdateSongLyrics,
  type AppServices,
} from '@application'
import type { PronunciationDictionary } from '@domain'
import { FakeDictionary } from './FakeDictionary'
import { FakeFilePicker } from './FakeFilePicker'
import { FakeLayeredPlayback } from './FakeLayeredPlayback'
import { FakePlayer } from './FakePlayer'
import { FakePronunciationSource, FakeSpeechSettingsStore } from './FakePronunciation'
import { FakeRecorder } from './FakeRecorder'
import { InMemorySongRepository } from './InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from './system'

export class FakeFileSaver {
  saved: Array<{ name: string; mimeType: string; bytes: ArrayBuffer }> = []

  saveFile(file: { name: string; mimeType: string; bytes: ArrayBuffer }): void {
    this.saved.push(file)
  }
}

export interface TestServices extends AppServices {
  pronunciationSource: FakePronunciationSource
  naturalPronunciationSource: FakePronunciationSource
  speechSettingsStore: FakeSpeechSettingsStore
  player: FakePlayer
  referencePlayer: FakePlayer
  layeredPlayer: FakeLayeredPlayback
  pronunciationPlayer: FakePlayer
  recorderFake: FakeRecorder
  fileSaver: FakeFileSaver
  filePickerFake: FakeFilePicker
  clock: FakeClock
}

export function createTestServices(
  dictionary: PronunciationDictionary = new FakeDictionary(),
): TestServices {
  const repo = new InMemorySongRepository()
  const ids = new FakeIdGenerator()
  const clock = new FakeClock(1_000)
  const pronunciationSource = new FakePronunciationSource()
  const naturalPronunciationSource = new FakePronunciationSource('azure-test')
  const speechSettings = new FakeSpeechSettingsStore()
  const player = new FakePlayer()
  const referencePlayer = new FakePlayer()
  const layeredPlayer = new FakeLayeredPlayback()
  const pronunciationPlayer = new FakePlayer()
  const recorderFake = new FakeRecorder()
  const fileSaver = new FakeFileSaver()
  const filePickerFake = new FakeFilePicker()

  return {
    listSongSummaries: createListSongSummaries({ repo }),
    createSong: createCreateSong({ repo, ids, clock }),
    deleteSong: createDeleteSong({ repo }),
    getStudyView: createGetStudyView({ repo, dictionary }),
    updateSongLyrics: createUpdateSongLyrics({ repo, ids, clock }),
    saveLineRecording: createSaveLineRecording({ repo, ids, clock }),
    saveFullRecording: createSaveFullRecording({ repo, ids, clock }),
    saveReferenceFullRecording: createSaveReferenceFullRecording({ repo, ids, clock }),
    exportFullRecording: createExportFullRecording({ fileSaver }),
    deleteRecording: createDeleteRecording({ repo }),
    clearSongRecordings: createClearSongRecordings({ repo }),
    importReferenceTrack: createImportReferenceTrack({ repo, ids, clock }),
    getReferenceTrack: createGetReferenceTrack({ repo }),
    deleteReferenceTrack: createDeleteReferenceTrack({ repo }),
    pronunciation: createPronunciationService({
      syllables: pronunciationSource,
      natural: naturalPronunciationSource,
      settings: speechSettings,
    }),
    speechSettings,
    recorder: recorderFake,
    playback: player,
    referencePlayback: referencePlayer,
    layeredPlayback: layeredPlayer,
    pronunciationPlayback: pronunciationPlayer,
    filePicker: filePickerFake,
    pronunciationSource,
    naturalPronunciationSource,
    speechSettingsStore: speechSettings,
    player,
    referencePlayer,
    layeredPlayer,
    pronunciationPlayer,
    recorderFake,
    fileSaver,
    filePickerFake,
    clock,
  }
}
