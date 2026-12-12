import {
  PronunciationError,
  type PronunciationSource,
  type PronunciationTarget,
  type RecordedClip,
  type SpeechSettingsStore,
} from '@domain'

export type AzureSdk = typeof import('microsoft-cognitiveservices-speech-sdk')

async function defaultLoadSdk(): Promise<AzureSdk> {
  return import('microsoft-cognitiveservices-speech-sdk')
}

function mapAzureError(error: unknown): PronunciationError {
  const message = error instanceof Error ? error.message : String(error)
  if (/401|403|auth|key|credential|permission/i.test(message)) {
    return new PronunciationError('auth', 'Azure 鉴权失败，请检查 key 和 region。', { cause: error })
  }
  if (/429|quota|exceeded/i.test(message)) {
    return new PronunciationError('quota', 'Azure 语音额度不足或请求过于频繁。', { cause: error })
  }
  if (/network|fetch|websocket|connect/i.test(message)) {
    return new PronunciationError('network', '连接 Azure 语音服务失败，请检查网络。', {
      cause: error,
    })
  }
  return new PronunciationError('unknown', 'Azure 语音生成失败，请稍后重试。', { cause: error })
}

export class AzureSpeechPronunciationSource implements PronunciationSource {
  readonly id = 'azure:zh-HK'

  private readonly settings: SpeechSettingsStore
  private readonly loadSdk: () => Promise<AzureSdk>

  constructor(settings: SpeechSettingsStore, loadSdk: () => Promise<AzureSdk> = defaultLoadSdk) {
    this.settings = settings
    this.loadSdk = loadSdk
  }

  async synthesize(target: PronunciationTarget): Promise<RecordedClip> {
    if (target.kind !== 'line') {
      throw new PronunciationError('unsupported', 'Azure 自然语音只用于整行朗读。')
    }

    const settings = this.settings.load()
    if (!settings.azureKey.trim() || !settings.azureRegion.trim()) {
      throw new PronunciationError(
        'not-configured',
        '请先在「发音设置」中填写 Azure Speech key 和 region。',
      )
    }

    let sdk: AzureSdk
    try {
      sdk = await this.loadSdk()
    } catch (error) {
      throw new PronunciationError('unsupported', '无法加载 Azure 语音组件。', { cause: error })
    }

    const config = sdk.SpeechConfig.fromSubscription(
      settings.azureKey.trim(),
      settings.azureRegion.trim(),
    )
    config.speechSynthesisVoiceName = settings.azureVoiceId
    config.speechSynthesisOutputFormat =
      sdk.SpeechSynthesisOutputFormat.Audio24Khz48KBitRateMonoMp3

    const synthesizer = new sdk.SpeechSynthesizer(config, undefined)

    try {
      const result = await new Promise<import('microsoft-cognitiveservices-speech-sdk').SpeechSynthesisResult>(
        (resolve, reject) => {
          let settled = false
          const timer = setTimeout(() => {
            if (settled) return
            settled = true
            reject(new PronunciationError('network', 'Azure 语音请求超时，请检查网络后重试。'))
          }, 30_000)

          const finish = (action: () => void) => {
            if (settled) return
            settled = true
            clearTimeout(timer)
            action()
          }

          synthesizer.speakTextAsync(
            target.text,
            (speechResult) => {
              finish(() => {
                if (speechResult.reason === sdk.ResultReason.SynthesizingAudioCompleted) {
                  resolve(speechResult)
                } else {
                  reject(
                    new PronunciationError(
                      'unknown',
                      speechResult.errorDetails || 'Azure 未返回有效音频。',
                    ),
                  )
                }
              })
            },
            (error) => finish(() => reject(new PronunciationError('unknown', error))),
          )
        },
      )

      const bytes = result.audioData
      if (!bytes || bytes.byteLength === 0) {
        throw new PronunciationError('unknown', 'Azure 返回了空音频。')
      }

      return {
        bytes,
        mimeType: 'audio/mpeg',
        durationMs: result.audioDuration > 0 ? result.audioDuration / 10_000 : 0,
        sampleRate: 24000,
        channelCount: 1,
      }
    } catch (error) {
      if (error instanceof PronunciationError) throw error
      throw mapAzureError(error)
    } finally {
      synthesizer.close()
    }
  }
}
