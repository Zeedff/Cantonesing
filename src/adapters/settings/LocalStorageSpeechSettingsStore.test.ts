import { DEFAULT_SPEECH_SETTINGS } from '@domain'
import { beforeEach, describe, expect, it } from 'vitest'
import { LocalStorageSpeechSettingsStore } from './LocalStorageSpeechSettingsStore'

describe('LocalStorageSpeechSettingsStore', () => {
  beforeEach(() => localStorage.clear())

  it('returns defaults when nothing is stored', () => {
    const store = new LocalStorageSpeechSettingsStore()
    expect(store.load()).toEqual(DEFAULT_SPEECH_SETTINGS)
  })

  it('round-trips settings and can clear the Azure key', () => {
    const store = new LocalStorageSpeechSettingsStore()
    store.save({
      ...DEFAULT_SPEECH_SETTINGS,
      azureKey: 'secret',
      azureVoiceId: 'zh-HK-WanLungNeural',
      preferNaturalLine: false,
    })

    expect(store.load()).toMatchObject({
      azureKey: 'secret',
      azureVoiceId: 'zh-HK-WanLungNeural',
      preferNaturalLine: false,
    })

    const next = store.clearAzureKey()
    expect(next.azureKey).toBe('')
    expect(store.load().azureKey).toBe('')
  })

  it('sanitizes malformed or unknown values', () => {
    localStorage.setItem(
      'cantonesing:speech-settings:v1',
      JSON.stringify({ azureVoiceId: 'not-a-voice', preferNaturalLine: 'yes' }),
    )
    const store = new LocalStorageSpeechSettingsStore()

    expect(store.load()).toMatchObject({
      azureVoiceId: DEFAULT_SPEECH_SETTINGS.azureVoiceId,
      preferNaturalLine: DEFAULT_SPEECH_SETTINGS.preferNaturalLine,
    })
  })
})
