import {
  createCreateSong,
  createDeleteRecording,
  createDeleteSong,
  createGetStudyView,
  createListSongSummaries,
  createSaveLineRecording,
  type AppServices,
} from '@application'
import type { PronunciationDictionary } from '@domain'
import { FakeDictionary } from './FakeDictionary'
import { FakePlayer } from './FakePlayer'
import { FakeRecorder } from './FakeRecorder'
import { InMemorySongRepository } from './InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from './system'

export function createTestServices(
  dictionary: PronunciationDictionary = new FakeDictionary(),
): AppServices {
  const repo = new InMemorySongRepository()
  const ids = new FakeIdGenerator()
  const clock = new FakeClock(1_000)

  return {
    listSongSummaries: createListSongSummaries({ repo }),
    createSong: createCreateSong({ repo, ids, clock }),
    deleteSong: createDeleteSong({ repo }),
    getStudyView: createGetStudyView({ repo, dictionary }),
    saveLineRecording: createSaveLineRecording({ repo, ids, clock }),
    deleteRecording: createDeleteRecording({ repo }),
    recorder: new FakeRecorder(),
    playback: new FakePlayer(),
  }
}
