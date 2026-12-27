import { Capacitor } from '@capacitor/core'
import { HtmlAudioPlayback } from '@adapters/audio/HtmlAudioPlayback'
import { HtmlLayeredPlayback } from '@adapters/audio/HtmlLayeredPlayback'
import { WebAudioMixer } from '@adapters/audio/WebAudioMixer'
import { WebMediaRecorder } from '@adapters/audio/WebMediaRecorder'
import { ToJyutpingDictionary } from '@adapters/jyutping/ToJyutpingDictionary'
import { AzureSpeechPronunciationSource } from '@adapters/pronunciation/AzureSpeechPronunciationSource'
import { JyutnetPronunciationSource } from '@adapters/pronunciation/JyutnetPronunciationSource'
import { LocalStorageSpeechSettingsStore } from '@adapters/settings/LocalStorageSpeechSettingsStore'
import { IdbSongRepository } from '@adapters/storage/IdbSongRepository'
import { CryptoIdGenerator } from '@adapters/system/CryptoIdGenerator'
import { BrowserFileSaver } from '@adapters/system/BrowserFileSaver'
import { BrowserFilePicker } from '@adapters/system/BrowserFilePicker'
import { SystemClock } from '@adapters/system/SystemClock'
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

export function createServices(): AppServices {
  const isIOS = Capacitor.getPlatform() === 'ios'
  const mixer = isIOS ? new WebAudioMixer() : undefined
  const repo = new IdbSongRepository()
  const dictionary = new ToJyutpingDictionary()
  const ids = new CryptoIdGenerator()
  const clock = new SystemClock()
  const speechSettings = new LocalStorageSpeechSettingsStore()
  const syllables = new JyutnetPronunciationSource()
  const natural = new AzureSpeechPronunciationSource(speechSettings)

  return {
    listSongSummaries: createListSongSummaries({ repo }),
    createSong: createCreateSong({ repo, ids, clock }),
    deleteSong: createDeleteSong({ repo }),
    getStudyView: createGetStudyView({ repo, dictionary }),
    updateSongLyrics: createUpdateSongLyrics({ repo, ids, clock }),
    saveLineRecording: createSaveLineRecording({ repo, ids, clock }),
    saveFullRecording: createSaveFullRecording({ repo, ids, clock }),
    saveReferenceFullRecording: createSaveReferenceFullRecording({ repo, ids, clock }),
    exportFullRecording: createExportFullRecording({ fileSaver: new BrowserFileSaver() }),
    deleteRecording: createDeleteRecording({ repo }),
    clearSongRecordings: createClearSongRecordings({ repo }),
    importReferenceTrack: createImportReferenceTrack({ repo, ids, clock }),
    getReferenceTrack: createGetReferenceTrack({ repo }),
    deleteReferenceTrack: createDeleteReferenceTrack({ repo }),
    pronunciation: createPronunciationService({
      syllables,
      natural,
      settings: speechSettings,
    }),
    speechSettings,
    recorder: new WebMediaRecorder(),
    playback: new HtmlAudioPlayback(mixer),
    referencePlayback: new HtmlAudioPlayback(),
    layeredPlayback: new HtmlLayeredPlayback(mixer),
    pronunciationPlayback: new HtmlAudioPlayback(),
    // iOS Files can grey out valid files when the provider lacks matching type metadata.
    filePicker: new BrowserFilePicker({ filterByType: !isIOS }),
  }
}
