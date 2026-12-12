import type { SpeechSettings } from '../model/pronunciation'

export interface SpeechSettingsStore {
  load(): SpeechSettings
  save(settings: SpeechSettings): void
  clearAzureKey(): SpeechSettings
}
