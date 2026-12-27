import {
  PlaybackError,
  type AudioPlayback,
  type PlaybackProgress,
  type PlaybackState,
  type RecordedClip,
} from '@domain'
import type { PlaybackMix, WebAudioMixer } from './WebAudioMixer'

function sameClip(a: RecordedClip, b: RecordedClip): boolean {
  return a.bytes === b.bytes && a.mimeType === b.mimeType
}

export class HtmlAudioPlayback implements AudioPlayback {
  private audio: HTMLAudioElement | null = null
  private url: string | null = null
  private loadedClip: RecordedClip | null = null
  private state: PlaybackState = 'idle'
  private currentTimeMs = 0
  private durationMs: number | null = null
  private pendingSeekMs: number | null = null
  private readonly mixer?: WebAudioMixer
  private mix?: PlaybackMix
  private readonly pendingCancels = new Set<() => void>()
  private readonly listeners = new Set<(state: PlaybackState) => void>()
  private readonly progressListeners = new Set<(progress: PlaybackProgress) => void>()

  constructor(mixer?: WebAudioMixer) {
    this.mixer = mixer
  }

  async load(clip: RecordedClip): Promise<void> {
    this.stop()
    this.setState('loading')
    const audio = this.createAudio(clip)
    audio.preload = 'metadata'
    if (this.mixer) {
      try {
        await this.prepareAudio(audio, clip)
      } catch (error) {
        if (this.audio !== audio) return
        this.stop()
        throw new PlaybackError('无法准备录音回放。', { cause: error })
      }
      if (this.audio !== audio) return
    }

    const metadata = new Promise<void>((resolve, reject) => {
      const onLoaded = () => {
        cleanup()
        resolve()
      }
      const onError = () => {
        cleanup()
        reject(new PlaybackError('这个浏览器无法播放该音频格式。', { cause: 'decode' }))
      }
      const onCancelled = () => {
        cleanup()
        reject(new PlaybackError('播放已取消。', { cause: 'cancelled' }))
      }
      const cleanup = () => {
        audio.removeEventListener('loadedmetadata', onLoaded)
        audio.removeEventListener('error', onError)
        this.pendingCancels.delete(onCancelled)
      }
      this.pendingCancels.add(onCancelled)
      audio.addEventListener('loadedmetadata', onLoaded)
      audio.addEventListener('error', onError)
    })

    audio.load()
    try {
      await metadata
    } catch (error) {
      if (this.audio !== audio) return
      this.stop()
      throw error
    }
    if (this.audio === audio && this.state === 'loading' && audio.paused) this.setState('ready')
  }

  async play(
    clip: RecordedClip,
    options: { playbackRate?: number; startAtMs?: number } = {},
  ): Promise<void> {
    if (this.audio && this.url && this.loadedClip && sameClip(this.loadedClip, clip)) {
      await this.playLoaded(this.audio, options)
      return
    }

    this.stop()
    this.setState('loading')
    const audio = this.createAudio(clip)
    audio.playbackRate = Math.max(0.5, Math.min(2, options.playbackRate ?? 1))
    if (options.startAtMs !== undefined) {
      const target = Math.max(0, options.startAtMs)
      this.pendingSeekMs = target
      this.currentTimeMs = target
      this.emitProgress()
    }
    try {
      if (this.mixer) {
        await this.prepareAudio(audio, clip)
        if (this.audio !== audio) return
      }
      await audio.play()
    } catch (error) {
      if (this.audio !== audio) return
      this.setState('error')
      this.stop()
      throw new PlaybackError('无法播放这个音频，请检查浏览器是否支持该格式。', { cause: error })
    }
  }

  pause(): void {
    if (this.audio && !this.audio.paused) this.audio.pause()
  }

  async resume(): Promise<void> {
    if (!this.audio) return
    try {
      await this.startAudio(this.audio)
    } catch (error) {
      this.setState('error')
      throw new PlaybackError('无法继续播放这个音频，请重试。', { cause: error })
    }
  }

  seek(timeMs: number): void {
    if (!this.audio) return
    if (this.durationMs === null) {
      this.pendingSeekMs = Math.max(0, timeMs)
      this.currentTimeMs = this.pendingSeekMs
      this.emitProgress()
      return
    }

    try {
      const next = Math.max(0, Math.min(timeMs, this.durationMs))
      this.audio.currentTime = next / 1000
      this.currentTimeMs = next
      if (this.state === 'ended') this.setState('paused')
      this.emitProgress()
    } catch {
      // Some browsers reject seeking before metadata; the next metadata event
      // will apply the pending position.
      this.pendingSeekMs = Math.max(0, timeMs)
    }
  }

  stop(): void {
    this.mix?.disconnect()
    this.mix = undefined
    for (const cancel of [...this.pendingCancels]) cancel()
    this.pendingCancels.clear()
    if (this.audio) {
      this.audio.pause()
      this.audio.removeAttribute('src')
      this.audio.load()
      this.audio = null
    }
    this.releaseUrl()
    this.loadedClip = null
    this.currentTimeMs = 0
    this.durationMs = null
    this.pendingSeekMs = null
    this.emitProgress()
    this.setState('idle')
  }

  getState(): PlaybackState {
    return this.state
  }

  getCurrentTimeMs(): number {
    if (this.audio && Number.isFinite(this.audio.currentTime)) {
      return this.audio.currentTime * 1000
    }
    return this.currentTimeMs
  }

  getDurationMs(): number | null {
    if (this.audio && Number.isFinite(this.audio.duration) && this.audio.duration > 0) {
      return this.audio.duration * 1000
    }
    return this.durationMs
  }

  subscribe(listener: (state: PlaybackState) => void): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  subscribeProgress(listener: (progress: PlaybackProgress) => void): () => void {
    this.progressListeners.add(listener)
    listener({ currentTimeMs: this.currentTimeMs, durationMs: this.durationMs })
    return () => {
      this.progressListeners.delete(listener)
    }
  }

  dispose(): void {
    this.stop()
    this.listeners.clear()
    this.progressListeners.clear()
  }

  private createAudio(clip: RecordedClip): HTMLAudioElement {
    this.url = this.mixer ? null : URL.createObjectURL(new Blob([clip.bytes], { type: clip.mimeType }))
    const audio = this.url ? new Audio(this.url) : new Audio()
    this.audio = audio
    this.loadedClip = clip
    audio.preservesPitch = true

    const isCurrent = () => this.audio === audio

    audio.addEventListener('loadedmetadata', () => {
      if (!isCurrent()) return
      this.durationMs =
        Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : null
      if (this.pendingSeekMs !== null) {
        try {
          audio.currentTime = Math.min(this.pendingSeekMs, this.durationMs ?? this.pendingSeekMs) / 1000
        } catch {
          // Ignore; duration/progress still become available.
        }
        this.currentTimeMs = audio.currentTime * 1000
        this.pendingSeekMs = null
      } else {
        this.currentTimeMs = audio.currentTime * 1000
      }
      this.emitProgress()
    })
    audio.addEventListener('durationchange', () => {
      if (!isCurrent()) return
      this.durationMs =
        Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration * 1000 : null
      this.emitProgress()
    })
    audio.addEventListener('timeupdate', () => {
      if (!isCurrent()) return
      this.currentTimeMs = audio.currentTime * 1000
      this.emitProgress()
    })
    audio.addEventListener('playing', () => {
      if (isCurrent()) this.setState('playing')
    })
    audio.addEventListener('pause', () => {
      if (isCurrent() && !audio.ended) this.setState('paused')
    })
    audio.addEventListener('ended', () => {
      if (!isCurrent()) return
      this.currentTimeMs = Number.isFinite(audio.duration) ? audio.duration * 1000 : 0
      this.emitProgress()
      this.setState('ended')
    })
    audio.addEventListener('error', () => {
      if (isCurrent()) this.setState('error')
    })

    return audio
  }

  private async prepareAudio(audio: HTMLAudioElement, clip: RecordedClip): Promise<void> {
    if (!this.mixer) return
    this.mix = this.mixer.connect(audio)
    const [blob] = await Promise.all([this.mix.prepare(clip), this.mix.resume()])
    if (this.audio !== audio || !blob) return
    this.url = URL.createObjectURL(blob)
    audio.src = this.url
  }

  private async startAudio(audio: HTMLAudioElement): Promise<void> {
    await Promise.all([this.mix?.resume(), audio.play()])
  }

  private async playLoaded(
    audio: HTMLAudioElement,
    options: { playbackRate?: number; startAtMs?: number },
  ): Promise<void> {
    this.setState('loading')
    audio.playbackRate = Math.max(0.5, Math.min(2, options.playbackRate ?? 1))
    if (options.startAtMs !== undefined) {
      const target = Math.max(0, options.startAtMs)
      if (this.durationMs === null) {
        this.pendingSeekMs = target
        this.currentTimeMs = target
        this.emitProgress()
      } else {
        try {
          audio.currentTime = Math.min(target, this.durationMs) / 1000
          this.currentTimeMs = audio.currentTime * 1000
          this.emitProgress()
        } catch {
          this.pendingSeekMs = target
        }
      }
    }

    try {
      await this.startAudio(audio)
    } catch (error) {
      if (this.audio !== audio) return
      this.setState('error')
      throw new PlaybackError('无法播放这个音频，请检查浏览器是否支持该格式。', { cause: error })
    }
  }

  private releaseUrl(): void {
    if (this.url) {
      URL.revokeObjectURL(this.url)
      this.url = null
    }
  }

  private emitProgress(): void {
    const progress = { currentTimeMs: this.currentTimeMs, durationMs: this.durationMs }
    for (const listener of this.progressListeners) listener(progress)
  }

  private setState(state: PlaybackState): void {
    if (this.state === state) return
    this.state = state
    for (const listener of this.listeners) listener(state)
  }
}
