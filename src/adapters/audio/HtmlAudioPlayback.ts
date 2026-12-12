import {
  PlaybackError,
  type AudioPlayback,
  type PlaybackState,
  type RecordedClip,
} from '@domain'

export class HtmlAudioPlayback implements AudioPlayback {
  private audio: HTMLAudioElement | null = null
  private url: string | null = null
  private state: PlaybackState = 'idle'
  private readonly listeners = new Set<(state: PlaybackState) => void>()

  async play(clip: RecordedClip, options: { playbackRate?: number } = {}): Promise<void> {
    this.stop()

    this.setState('loading')
    const blob = new Blob([clip.bytes], { type: clip.mimeType })
    const url = URL.createObjectURL(blob)
    this.url = url

    const audio = new Audio(url)
    this.audio = audio
    audio.preservesPitch = true
    audio.playbackRate = Math.max(0.5, Math.min(2, options.playbackRate ?? 1))

    audio.addEventListener('playing', () => this.setState('playing'))
    audio.addEventListener('pause', () => {
      if (this.audio && !this.audio.ended) this.setState('paused')
    })
    audio.addEventListener('ended', () => {
      this.setState('ended')
      this.releaseUrl()
    })
    audio.addEventListener('error', () => this.setState('error'))

    try {
      await audio.play()
    } catch (error) {
      this.setState('error')
      this.stop()
      throw new PlaybackError('无法播放这段录音，请重试。', { cause: error })
    }
  }

  stop(): void {
    if (this.audio) {
      this.audio.pause()
      this.audio.removeAttribute('src')
      this.audio.load()
      this.audio = null
    }
    this.releaseUrl()
    this.setState('idle')
  }

  getState(): PlaybackState {
    return this.state
  }

  subscribe(listener: (state: PlaybackState) => void): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => {
      this.listeners.delete(listener)
    }
  }

  dispose(): void {
    this.stop()
    this.listeners.clear()
  }

  private releaseUrl(): void {
    if (this.url) {
      URL.revokeObjectURL(this.url)
      this.url = null
    }
  }

  private setState(state: PlaybackState): void {
    if (this.state === state) return
    this.state = state
    for (const listener of this.listeners) listener(state)
  }
}
