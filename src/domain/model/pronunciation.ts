import type { RecordedClip } from './audio'

export type PronunciationTarget =
  | { kind: 'line'; text: string; syllables: string[] }
  | { kind: 'character'; char: string; reading: string }

export interface PronunciationResult {
  clip: RecordedClip
  sourceId: string
  fallbackNotice?: string
}

export interface SpeechSettings {
  azureKey: string
  azureRegion: string
  azureVoiceId: string
  preferNaturalLine: boolean
  pronunciationRate: number
}

export const PRONUNCIATION_RATES = [
  { value: 0.75, label: '0.75× · 慢速' },
  { value: 0.9, label: '0.9× · 稍慢' },
  { value: 1.0, label: '1.0× · 自然' },
  { value: 1.15, label: '1.15× · 稍快' },
  { value: 1.3, label: '1.3× · 快速' },
] as const

export const AZURE_CANTONESE_VOICES = [
  { id: 'zh-HK-HiuMaanNeural', label: 'HiuMaan · 女声（默认）' },
  { id: 'zh-HK-WanLungNeural', label: 'WanLung · 男声' },
  { id: 'zh-HK-HiuGaaiNeural', label: 'HiuGaai · 女声' },
] as const

export const DEFAULT_SPEECH_SETTINGS: SpeechSettings = {
  azureKey: '',
  azureRegion: 'eastasia',
  azureVoiceId: 'zh-HK-HiuMaanNeural',
  preferNaturalLine: true,
  pronunciationRate: 1.0,
}
