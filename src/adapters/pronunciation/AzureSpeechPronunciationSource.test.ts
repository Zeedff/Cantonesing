import { DEFAULT_SPEECH_SETTINGS } from '@domain'
import { describe, expect, it, vi } from 'vitest'
import { FakeSpeechSettingsStore } from '../../test/fakes/FakePronunciation'
import {
  AzureSpeechPronunciationSource,
  type AzureSdk,
} from './AzureSpeechPronunciationSource'

function createSdk(options: { fail?: boolean } = {}) {
  const close = vi.fn()
  const speakTextAsync = vi.fn((_text: string, onSuccess: (result: unknown) => void, onError: (message: string) => void) => {
    if (options.fail) {
      onError('network unavailable')
      return
    }
    onSuccess({
      reason: 1,
      audioData: new Uint8Array([1, 2, 3]).buffer,
      audioDuration: 20000,
      errorDetails: '',
    })
  })
  const config = {
    speechSynthesisVoiceName: '',
    speechSynthesisOutputFormat: 0,
  }

  const sdk = {
    SpeechConfig: {
      fromSubscription: vi.fn(() => config),
    },
    SpeechSynthesisOutputFormat: {
      Audio24Khz48KBitRateMonoMp3: 7,
    },
    ResultReason: {
      SynthesizingAudioCompleted: 1,
    },
    SpeechSynthesizer: class {
      speakTextAsync = speakTextAsync
      close = close
    },
  } as unknown as AzureSdk

  return { sdk, config, close, speakTextAsync }
}

function settingsWithKey() {
  const settings = new FakeSpeechSettingsStore()
  settings.save({
    ...DEFAULT_SPEECH_SETTINGS,
    azureKey: 'key',
    azureRegion: 'eastasia',
    azureVoiceId: 'zh-HK-WanLungNeural',
  })
  return settings
}

describe('AzureSpeechPronunciationSource', () => {
  it('synthesizes a line with the configured voice', async () => {
    const { sdk, config, close } = createSdk()
    const source = new AzureSpeechPronunciationSource(settingsWithKey(), async () => sdk)

    const clip = await source.synthesize({ kind: 'line', text: '你好', syllables: ['nei5', 'hou2'] })

    expect(config.speechSynthesisVoiceName).toBe('zh-HK-WanLungNeural')
    expect(clip.mimeType).toBe('audio/mpeg')
    expect(clip.durationMs).toBe(2)
    expect(close).toHaveBeenCalled()
  })

  it('rejects when Azure is not configured', async () => {
    const source = new AzureSpeechPronunciationSource(
      new FakeSpeechSettingsStore(),
      async () => createSdk().sdk,
    )

    await expect(
      source.synthesize({ kind: 'line', text: '你好', syllables: ['nei5', 'hou2'] }),
    ).rejects.toMatchObject({ pronunciationCode: 'not-configured' })
  })

  it('rejects character targets', async () => {
    const source = new AzureSpeechPronunciationSource(settingsWithKey(), async () => createSdk().sdk)

    await expect(
      source.synthesize({ kind: 'character', char: '你', reading: 'nei5' }),
    ).rejects.toMatchObject({ pronunciationCode: 'unsupported' })
  })

  it('surfaces SDK failures', async () => {
    const { sdk } = createSdk({ fail: true })
    const source = new AzureSpeechPronunciationSource(settingsWithKey(), async () => sdk)

    await expect(
      source.synthesize({ kind: 'line', text: '你好', syllables: ['nei5', 'hou2'] }),
    ).rejects.toMatchObject({ pronunciationCode: 'unknown' })
  })
})
