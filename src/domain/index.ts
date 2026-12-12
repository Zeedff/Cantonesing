export * from './model/song'
export * from './model/audio'
export * from './model/jyutping'
export * from './model/referenceTrack'
export * from './model/pronunciation'
export * from './model/errors'

export type { IdGenerator } from './ports/IdGenerator'
export type { Clock } from './ports/Clock'
export type { SongRepository } from './ports/SongRepository'
export type { PronunciationDictionary, DictionaryReading } from './ports/PronunciationDictionary'
export type { AudioRecorder, RecordingOptions } from './ports/AudioRecorder'
export type { AudioPlayback, PlaybackProgress } from './ports/AudioPlayback'
export type {
  LayeredPlayback,
  LayeredPlaybackOptions,
  LayeredPlaybackRequest,
  LayeredProgress,
  PlaybackLayer,
} from './ports/LayeredPlayback'
export type { PitchAnalyzer } from './ports/PitchAnalyzer'
export type { PronunciationSource } from './ports/PronunciationSource'
export type { SpeechSettingsStore } from './ports/SpeechSettingsStore'
export type { FileSaver, SaveFileInput } from './ports/FileSaver'
export type { LocalFilePicker, PickedAudioFile, PickedLrcFile } from './ports/LocalFilePicker'

export { parseLyrics } from './lyrics/parseLyrics'
export { parseLrc } from './lyrics/parseLrc'
export type { ParsedLrc, ParsedLrcLine } from './lyrics/parseLrc'
export { alignLrcToLyricLines, activeLineIdAt } from './lyrics/alignLrc'
export type { LrcAlignment } from './lyrics/alignLrc'
export { annotateLine, splitReading } from './jyutping/annotate'
