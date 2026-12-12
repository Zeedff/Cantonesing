import {
  AZURE_CANTONESE_VOICES,
  DEFAULT_SPEECH_SETTINGS,
  PRONUNCIATION_RATES,
  type SpeechSettings,
  type SpeechSettingsStore,
} from '@domain'

const STORAGE_KEY = 'cantonesing:speech-settings:v1'

function sanitize(value: unknown): SpeechSettings {
  if (!value || typeof value !== 'object') return { ...DEFAULT_SPEECH_SETTINGS }
  const record = value as Record<string, unknown>
  const voiceId =
    typeof record.azureVoiceId === 'string' &&
    AZURE_CANTONESE_VOICES.some((voice) => voice.id === record.azureVoiceId)
      ? record.azureVoiceId
      : DEFAULT_SPEECH_SETTINGS.azureVoiceId

  return {
    azureKey: typeof record.azureKey === 'string' ? record.azureKey : '',
    azureRegion:
      typeof record.azureRegion === 'string' && record.azureRegion.trim()
        ? record.azureRegion.trim()
        : DEFAULT_SPEECH_SETTINGS.azureRegion,
    azureVoiceId: voiceId,
    preferNaturalLine:
      typeof record.preferNaturalLine === 'boolean'
        ? record.preferNaturalLine
        : DEFAULT_SPEECH_SETTINGS.preferNaturalLine,
    pronunciationRate: PRONUNCIATION_RATES.some(
      (rate) => rate.value === record.pronunciationRate,
    )
      ? (record.pronunciationRate as number)
      : DEFAULT_SPEECH_SETTINGS.pronunciationRate,
  }
}

export class LocalStorageSpeechSettingsStore implements SpeechSettingsStore {
  load(): SpeechSettings {
    if (typeof localStorage === 'undefined') return { ...DEFAULT_SPEECH_SETTINGS }
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? sanitize(JSON.parse(raw)) : { ...DEFAULT_SPEECH_SETTINGS }
    } catch {
      return { ...DEFAULT_SPEECH_SETTINGS }
    }
  }

  save(settings: SpeechSettings): void {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitize(settings)))
  }

  clearAzureKey(): SpeechSettings {
    const next = { ...this.load(), azureKey: '' }
    this.save(next)
    return next
  }
}
