import {
  PlaybackError,
  type LayeredPlayback,
  type LayeredPlaybackOptions,
  type LayeredPlaybackRequest,
  type LayeredProgress,
  type PlaybackState,
} from '@domain'
import type { PlaybackMix, WebAudioMixer } from './WebAudioMixer'

function audioFromClip(
  clip: { bytes: ArrayBuffer; mimeType: string },
  deferSource: boolean,
): { audio: HTMLAudioElement; url: string | null } {
  if (deferSource) return { audio: new Audio(), url: null }
  const url = URL.createObjectURL(new Blob([clip.bytes], { type: clip.mimeType }))
  return { audio: new Audio(url), url }
}


export class HtmlLayeredPlayback implements LayeredPlayback {
  private vocal: HTMLAudioElement | null = null
  private backing: HTMLAudioElement | null = null
  private vocalUrl: string | null = null
  private backingUrl: string | null = null
  private vocalStartMs = 0
  private backingStartMs = 0
  private durationMs = 0
  private currentTimeMs = 0
  private pendingSeekMs: number | null = null
  private metadataReady = false
  private backingEnabled = true
  private backingVolume = 0.7
  private state: PlaybackState = 'idle'
  private readonly mixer?: WebAudioMixer
  private mix?: PlaybackMix
  private readonly pendingCancels = new Set<() => void>()
  private readonly listeners = new Set<(state: PlaybackState) => void>()
  private readonly progressListeners = new Set<(progress: LayeredProgress) => void>()

  constructor(mixer?: WebAudioMixer) {
    this.mixer = mixer
  }

  async play(request: LayeredPlaybackRequest, options: LayeredPlaybackOptions): Promise<void> {
    this.stop()
    this.setState('loading')
    this.metadataReady = false
    this.backingEnabled = options.backingEnabled
    this.backingVolume = clampVolume(options.backingVolume)
    this.vocalStartMs = Math.max(0, request.vocal.startAtMs)
    this.backingStartMs = Math.max(0, request.backing?.startAtMs ?? 0)
    this.durationMs = Math.max(0, request.vocal.clip.durationMs - this.vocalStartMs)

    const vocalSource = audioFromClip(request.vocal.clip, !!this.mixer)
    this.vocal = vocalSource.audio
    this.vocalUrl = vocalSource.url
    const backingSource = request.backing
      ? audioFromClip(request.backing.clip, !!this.mixer)
      : null
    this.backing = backingSource?.audio ?? null
    this.backingUrl = backingSource?.url ?? null

    const vocal = this.vocal
    let backing = this.backing
    const isCurrent = () => this.vocal === vocal
    vocal.preservesPitch = true
    if (backing) backing.preservesPitch = true

    vocal.addEventListener('loadedmetadata', () => {
      if (!isCurrent()) return
      this.refreshDuration()
      this.metadataReady = true
      this.currentTimeMs = this.pendingSeekMs ?? 0
      this.emitProgress()
    })
    vocal.addEventListener('timeupdate', () => {
      if (!isCurrent()) return
      this.currentTimeMs = Math.max(0, vocal.currentTime * 1000 - this.vocalStartMs)
      this.emitProgress()
    })
    vocal.addEventListener('playing', () => {
      if (isCurrent()) this.setState('playing')
    })
    vocal.addEventListener('pause', () => {
      if (isCurrent() && !vocal.ended) this.setState('paused')
    })
    vocal.addEventListener('ended', () => {
      if (!isCurrent()) return
      this.currentTimeMs = this.durationMs
      this.emitProgress()
      this.setState('ended')
      backing?.pause()
    })
    vocal.addEventListener('error', () => {
      if (isCurrent()) this.setState('error')
    })
    if (backing) {
      backing.addEventListener('error', () => {
        if (isCurrent()) this.setState('error')
      })
    }

    try {
      // Unlock Web Audio during the tap, before waiting for media metadata.
      this.mix = this.mixer?.connect(
        vocal,
        backing,
        request.backing?.clip,
        (this.backingStartMs - this.vocalStartMs) / 1000,
      )
      if (this.mix) {
        const [blob] = await Promise.all([this.mix.prepare(request.vocal.clip), this.mix.resume()])
        if (!isCurrent() || !blob) return
        this.vocalUrl = URL.createObjectURL(blob)
        vocal.src = this.vocalUrl
        if (this.mix.bufferedBacking) {
          this.backing = null
          backing = null
        } else if (backing && request.backing) {
          const { bytes, mimeType } = request.backing.clip
          this.backingUrl = URL.createObjectURL(new Blob([bytes], { type: mimeType }))
          backing.src = this.backingUrl
        }
      }
      const metadata = [
        this.waitForMetadata(vocal),
        ...(backing ? [this.waitForMetadata(backing)] : []),
      ]
      vocal.load()
      backing?.load()
      await Promise.all(metadata)
      if (!isCurrent()) return
      this.refreshDuration()
      const startMs = Math.max(0, Math.min(this.pendingSeekMs ?? 0, this.durationMs))
      this.pendingSeekMs = null
      this.currentTimeMs = startMs
      vocal.currentTime = (this.vocalStartMs + startMs) / 1000
      if (backing) {
        const backingLimitMs =
          Number.isFinite(backing.duration) && backing.duration > 0
            ? backing.duration * 1000
            : this.backingStartMs + startMs
        backing.currentTime =
          Math.min(this.backingStartMs + startMs, backingLimitMs) / 1000
      }
      this.applyBackingVolume()
      this.emitProgress()
      const vocalPlay = vocal.play()
      const backingPlay = backing?.play()
      await Promise.all([vocalPlay, ...(backingPlay ? [backingPlay] : [])])
      if (isCurrent() && !vocal.paused) this.setState('playing')
    } catch (error) {
      if (!isCurrent()) return
      this.setState('error')
      this.stop()
      throw error instanceof PlaybackError
        ? error
        : new PlaybackError('无法同时播放人声与原声，请重试。', { cause: error })
    }
  }

  pause(): void {
    this.vocal?.pause()
    this.backing?.pause()
  }

  async resume(): Promise<void> {
    if (!this.vocal) return
    try {
      await Promise.all([
        this.mix?.resume(),
        this.vocal.play(),
        ...(this.backing ? [this.backing.play()] : []),
      ])
    } catch (error) {
      this.setState('error')
      throw new PlaybackError('无法继续播放跟唱，请重试。', { cause: error })
    }
  }

  seek(timeMs: number): void {
    if (!this.vocal) return
    const target = Math.max(0, Math.min(timeMs, this.durationMs))
    this.pendingSeekMs = target
    try {
      this.vocal.currentTime = (this.vocalStartMs + target) / 1000
      if (this.backing) {
        const backingDurationMs =
          Number.isFinite(this.backing.duration) && this.backing.duration > 0
            ? this.backing.duration * 1000
            : this.backingStartMs + target
        this.backing.currentTime =
          Math.min(this.backingStartMs + target, backingDurationMs) / 1000
      }
      if (this.metadataReady) this.pendingSeekMs = null
      this.currentTimeMs = target
      if (this.state === 'ended') this.setState('paused')
      this.emitProgress()
    } catch {
      this.currentTimeMs = target
      this.emitProgress()
    }
  }

  setBackingEnabled(enabled: boolean): void {
    this.backingEnabled = enabled
    if (enabled && this.backingVolume <= 0) this.backingVolume = 0.7
    this.applyBackingVolume()
    this.emitProgress()
  }

  setBackingVolume(volume: number): void {
    this.backingVolume = clampVolume(volume)
    this.backingEnabled = this.backingVolume > 0
    this.applyBackingVolume()
    this.emitProgress()
  }

  stop(): void {
    this.mix?.disconnect()
    this.mix = undefined
    for (const cancel of [...this.pendingCancels]) cancel()
    this.pendingCancels.clear()
    if (this.vocal) {
      this.vocal.pause()
      this.vocal.removeAttribute('src')
      this.vocal.load()
      this.vocal = null
    }
    if (this.backing) {
      this.backing.pause()
      this.backing.removeAttribute('src')
      this.backing.load()
      this.backing = null
    }
    releaseUrl(this.vocalUrl)
    releaseUrl(this.backingUrl)
    this.vocalUrl = null
    this.backingUrl = null
    this.currentTimeMs = 0
    this.durationMs = 0
    this.pendingSeekMs = null
    this.metadataReady = false
    this.emitProgress()
    this.setState('idle')
  }

  getState(): PlaybackState {
    return this.state
  }

  getCurrentTimeMs(): number {
    if (this.vocal && Number.isFinite(this.vocal.currentTime)) {
      return Math.max(0, this.vocal.currentTime * 1000 - this.vocalStartMs)
    }
    return this.currentTimeMs
  }

  getDurationMs(): number {
    return this.durationMs
  }

  subscribe(listener: (state: PlaybackState) => void): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  subscribeProgress(listener: (progress: LayeredProgress) => void): () => void {
    this.progressListeners.add(listener)
    listener(this.progress())
    return () => {
      this.progressListeners.delete(listener)
    }
  }

  private waitForMetadata(audio: HTMLAudioElement): Promise<void> {
    return new Promise((resolve, reject) => {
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
  }

  private refreshDuration(): void {
    if (this.vocal && Number.isFinite(this.vocal.duration) && this.vocal.duration > 0) {
      this.durationMs = Math.max(0, this.vocal.duration * 1000 - this.vocalStartMs)
    }
  }

  private applyBackingVolume(): void {
    const volume = this.backingEnabled ? this.backingVolume : 0
    if (this.mix) this.mix.setBackingVolume(volume)
    else if (this.backing) this.backing.volume = volume
  }

  private progress(): LayeredProgress {
    return {
      currentTimeMs: this.currentTimeMs,
      durationMs: this.durationMs,
      backingEnabled: this.backingEnabled,
      backingVolume: this.backingVolume,
    }
  }

  private emitProgress(): void {
    const progress = this.progress()
    for (const listener of this.progressListeners) listener(progress)
  }

  private setState(state: PlaybackState): void {
    if (this.state === state) return
    this.state = state
    for (const listener of this.listeners) listener(state)
  }
}

function clampVolume(volume: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.7))
}

function releaseUrl(url: string | null): void {
  if (url) URL.revokeObjectURL(url)
}
