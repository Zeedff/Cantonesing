import {
  createCreateSong,
  createDeleteRecording,
  createDeleteSong,
  createGetStudyView,
  createListSongSummaries,
  createPronunciationService,
  createSaveFullRecording,
  createSaveLineRecording,
  type AppServices,
} from '@application'
import type { PronunciationDictionary } from '@domain'
import { FakeDictionary } from './FakeDictionary'
import { FakePlayer } from './FakePlayer'
import { FakePronunciationSource, FakeSpeechSettingsStore } from './FakePronunciation'
import { FakeRecorder } from './FakeRecorder'
import { InMemorySongRepository } from './InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from './system'

export interface TestServices extends AppServices {
  pronunciationSource: FakePronunciationSource
  naturalPronunciationSource: FakePronunciationSource
  speechSettingsStore: FakeSpeechSettingsStore
  player: FakePlayer
  recorderFake: FakeRecorder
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
  const recorderFake = new FakeRecorder()

  return {
    listSongSummaries: createListSongSummaries({ repo }),
    createSong: createCreateSong({ repo, ids, clock }),
    deleteSong: createDeleteSong({ repo }),
    getStudyView: createGetStudyView({ repo, dictionary }),
    saveLineRecording: createSaveLineRecording({ repo, ids, clock }),
    saveFullRecording: createSaveFullRecording({ repo, ids, clock }),
    deleteRecording: createDeleteRecording({ repo }),
    pronunciation: createPronunciationService({
      syllables: pronunciationSource,
      natural: naturalPronunciationSource,
      settings: speechSettings,
    }),
    speechSettings,
    recorder: recorderFake,
    playback: player,
    pronunciationSource,
    naturalPronunciationSource,
    speechSettingsStore: speechSettings,
    player,
    recorderFake,
  }
}
