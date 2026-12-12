import {
  PronunciationError,
  splitReading,
  type PronunciationSource,
  type PronunciationTarget,
  type RecordedClip,
} from '@domain'
import { encodeMonoWav } from './wav'

export interface JyutnetOptions {
  baseUrl?: string
  fetchImpl?: typeof fetch
  audioContextFactory?: () => AudioContext
  gapMs?: number
}

export class JyutnetPronunciationSource implements PronunciationSource {
  readonly id = 'jyutnet:kt'

  private readonly baseUrl: string
  private readonly fetchImpl: typeof fetch
  private readonly createAudioContext: () => AudioContext
  private readonly gapMs: number
  private audioContext: AudioContext | null = null

  constructor(options: JyutnetOptions = {}) {
    this.baseUrl =
      options.baseUrl ?? new URL('audio/jyutnet/', document.baseURI).href
    // Bind fetch to globalThis: calling it as `this.fetchImpl(url)` would
    // otherwise pass the adapter as `this` and can throw "Illegal invocation".
    this.fetchImpl = (options.fetchImpl ?? globalThis.fetch).bind(globalThis)
    this.createAudioContext = options.audioContextFactory ?? (() => new AudioContext())
    this.gapMs = options.gapMs ?? 45
  }

  async synthesize(target: PronunciationTarget): Promise<RecordedClip> {
    const syllables =
      target.kind === 'character'
        ? splitReading(target.reading).map((syllable) => syllable.syllable)
        : target.syllables

    if (syllables.length === 0) {
      throw new PronunciationError('missing-syllable', '这句没有可播放的粤语音节。')
    }

    const unique = [...new Set(syllables)]
    const bytesBySyllable = new Map<string, ArrayBuffer>()

    await Promise.all(
      unique.map(async (syllable) => {
        const url = new URL(`${encodeURIComponent(syllable)}.opus`, this.baseUrl)
        let response: Response
        try {
          response = await this.fetchImpl(url)
        } catch (error) {
          console.warn('Standard pronunciation audio fetch failed', url.href, error)
          throw new PronunciationError(
            'network',
            `标准发音音频加载失败（${syllable}）。请运行 pnpm setup:audio，并用 pnpm start 打开页面。`,
            { cause: error },
          )
        }

        if (response.status === 404) {
          throw new PronunciationError(
            'missing-syllable',
            `音节 ${syllable} 暂无标准录音；可尝试整行自然语音。`,
          )
        }
        if (!response.ok) {
          throw new PronunciationError('network', `标准发音音频加载失败（HTTP ${response.status}）。`)
        }

        bytesBySyllable.set(syllable, await response.arrayBuffer())
      }),
    )

    if (syllables.length === 1) {
      return {
        bytes: bytesBySyllable.get(syllables[0])!,
        mimeType: 'audio/ogg;codecs=opus',
        durationMs: 0,
        sampleRate: 48000,
        channelCount: 1,
      }
    }

    return await this.concatenate(syllables, bytesBySyllable)
  }

  dispose(): void {
    if (this.audioContext && this.audioContext.state !== 'closed') {
      void this.audioContext.close()
    }
    this.audioContext = null
  }

  private getAudioContext(): AudioContext {
    this.audioContext ??= this.createAudioContext()
    return this.audioContext
  }

  private async concatenate(
    syllables: string[],
    bytesBySyllable: Map<string, ArrayBuffer>,
  ): Promise<RecordedClip> {
    const context = this.getAudioContext()
    const buffers: AudioBuffer[] = []

    for (const syllable of syllables) {
      const bytes = bytesBySyllable.get(syllable)!.slice(0)
      try {
        buffers.push(await context.decodeAudioData(bytes))
      } catch (error) {
        throw new PronunciationError(
          'unsupported',
          `当前浏览器无法解码音节 ${syllable}（Ogg Opus）。`,
          { cause: error },
        )
      }
    }

    const sampleRate = buffers[0].sampleRate
    const gapFrames = Math.max(0, Math.round((sampleRate * this.gapMs) / 1000))
    const totalFrames =
      buffers.reduce((sum, buffer) => sum + buffer.length, 0) +
      gapFrames * Math.max(0, buffers.length - 1)

    const pcm = new Float32Array(totalFrames)
    let offset = 0
    for (const buffer of buffers) {
      pcm.set(buffer.getChannelData(0), offset)
      offset += buffer.length + gapFrames
    }

    return {
      bytes: encodeMonoWav(pcm, sampleRate),
      mimeType: 'audio/wav',
      durationMs: (totalFrames / sampleRate) * 1000,
      sampleRate,
      channelCount: 1,
    }
  }
}
