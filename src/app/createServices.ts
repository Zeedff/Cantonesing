import { HtmlAudioPlayback } from '@adapters/audio/HtmlAudioPlayback'
import { WebMediaRecorder } from '@adapters/audio/WebMediaRecorder'
import { ToJyutpingDictionary } from '@adapters/jyutping/ToJyutpingDictionary'
import { IdbSongRepository } from '@adapters/storage/IdbSongRepository'
import { CryptoIdGenerator } from '@adapters/system/CryptoIdGenerator'
import { SystemClock } from '@adapters/system/SystemClock'
import {
  createCreateSong,
  createDeleteRecording,
  createDeleteSong,
  createGetStudyView,
  createListSongSummaries,
  createSaveLineRecording,
  type AppServices,
} from '@application'

export function createServices(): AppServices {
  const repo = new IdbSongRepository()
  const dictionary = new ToJyutpingDictionary()
  const ids = new CryptoIdGenerator()
  const clock = new SystemClock()

  return {
    listSongSummaries: createListSongSummaries({ repo }),
    createSong: createCreateSong({ repo, ids, clock }),
    deleteSong: createDeleteSong({ repo }),
    getStudyView: createGetStudyView({ repo, dictionary }),
    saveLineRecording: createSaveLineRecording({ repo, ids, clock }),
    deleteRecording: createDeleteRecording({ repo }),
    recorder: new WebMediaRecorder(),
    playback: new HtmlAudioPlayback(),
  }
}
