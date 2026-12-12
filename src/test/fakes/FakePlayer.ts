import type { AudioPlayback, PlaybackProgress, PlaybackState, RecordedClip } from '@domain'

export class FakePlayer implements AudioPlayback {
  private state: PlaybackState = 'idle'
  private currentTimeMs = 0
  private durationMs: number | null = null
  private readonly listeners = new Set<(state: PlaybackState) => void>()
  private readonly progressListeners = new Set<(progress: PlaybackProgress) => void>()
  lastPlayed: RecordedClip | null = null
  lastRate = 1
  lastStartAtMs = 0
  loadedClip: RecordedClip | null = null
  pauseCalls = 0
  resumeCalls = 0
  failNextPlay = false

  async load(clip: RecordedClip): Promise<void> {
    this.loadedClip = clip
    this.currentTimeMs = 0
    this.durationMs = clip.durationMs > 0 ? clip.durationMs : null
    this.setState('ready')
    this.emitProgress()
  }

  async play(
    clip: RecordedClip,
    options: { playbackRate?: number; startAtMs?: number } = {},
  ): Promise<void> {
    if (this.failNextPlay) {
      this.failNextPlay = false
      this.setState('error')
      throw new Error('playback blocked')
    }
    this.lastPlayed = clip
    this.loadedClip = clip
    this.lastRate = options.playbackRate ?? 1
    this.lastStartAtMs = options.startAtMs ?? 0
    this.currentTimeMs = options.startAtMs ?? 0
    this.durationMs = clip.durationMs > 0 ? clip.durationMs : null
    this.setState('playing')
    this.emitProgress()
  }

  pause(): void {
    this.pauseCalls += 1
    this.setState('paused')
  }

  async resume(): Promise<void> {
    this.resumeCalls += 1
    this.setState('playing')
  }

  seek(timeMs: number): void {
    this.currentTimeMs = Math.max(0, this.durationMs ? Math.min(timeMs, this.durationMs) : timeMs)
    this.emitProgress()
  }

  stop(): void {
    this.currentTimeMs = 0
    this.durationMs = null
    this.loadedClip = null
    this.emitProgress()
    this.setState('idle')
  }

  getState(): PlaybackState {
    return this.state
  }

  getCurrentTimeMs(): number {
    return this.currentTimeMs
  }

  getDurationMs(): number | null {
    return this.durationMs
  }

  subscribe(listener: (state: PlaybackState) => void): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => this.listeners.delete(listener)
  }

  subscribeProgress(listener: (progress: PlaybackProgress) => void): () => void {
    this.progressListeners.add(listener)
    listener({ currentTimeMs: this.currentTimeMs, durationMs: this.durationMs })
    return () => this.progressListeners.delete(listener)
  }

  advance(ms: number): void {
    this.currentTimeMs = (this.currentTimeMs + ms) % (this.durationMs ?? 60_000)
    this.emitProgress()
  }

  finish(): void {
    this.currentTimeMs = this.durationMs ?? 0
    this.emitProgress()
    this.setState('ended')
  }

  private emitProgress(): void {
    const progress = { currentTimeMs: this.currentTimeMs, durationMs: this.durationMs }
    for (const listener of this.progressListeners) listener(progress)
  }

  private setState(state: PlaybackState): void {
    this.state = state
    for (const listener of this.listeners) listener(state)
  }
}
