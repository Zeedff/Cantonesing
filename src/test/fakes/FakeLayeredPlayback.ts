import type {
  LayeredPlayback,
  LayeredPlaybackOptions,
  LayeredPlaybackRequest,
  LayeredProgress,
  PlaybackState,
} from '@domain'

export class FakeLayeredPlayback implements LayeredPlayback {
  private state: PlaybackState = 'idle'
  private currentTimeMs = 0
  private durationMs = 0
  private backingEnabled = true
  private backingVolume = 0.7
  private readonly listeners = new Set<(state: PlaybackState) => void>()
  private readonly progressListeners = new Set<(progress: LayeredProgress) => void>()
  lastRequest: LayeredPlaybackRequest | null = null
  lastOptions: LayeredPlaybackOptions | null = null
  stopCalls = 0

  async play(request: LayeredPlaybackRequest, options: LayeredPlaybackOptions): Promise<void> {
    this.lastRequest = request
    this.lastOptions = { ...options }
    this.backingEnabled = options.backingEnabled
    this.backingVolume = options.backingVolume
    this.currentTimeMs = 0
    this.durationMs = Math.max(0, request.vocal.clip.durationMs - request.vocal.startAtMs)
    this.setState('playing')
    this.emitProgress()
  }

  pause(): void {
    this.setState('paused')
  }

  async resume(): Promise<void> {
    this.setState('playing')
  }

  seek(timeMs: number): void {
    this.currentTimeMs = Math.max(0, Math.min(timeMs, this.durationMs))
    if (this.state === 'ended') this.setState('paused')
    this.emitProgress()
  }

  setBackingEnabled(enabled: boolean): void {
    this.backingEnabled = enabled
    if (enabled && this.backingVolume <= 0) this.backingVolume = 0.7
    this.emitProgress()
  }

  setBackingVolume(volume: number): void {
    this.backingVolume = Math.max(0, Math.min(1, volume))
    this.backingEnabled = this.backingVolume > 0
    this.emitProgress()
  }

  stop(): void {
    this.stopCalls += 1
    this.currentTimeMs = 0
    this.durationMs = 0
    this.emitProgress()
    this.setState('idle')
  }

  getState(): PlaybackState {
    return this.state
  }

  getCurrentTimeMs(): number {
    return this.currentTimeMs
  }

  getDurationMs(): number {
    return this.durationMs
  }

  subscribe(listener: (state: PlaybackState) => void): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => this.listeners.delete(listener)
  }

  subscribeProgress(listener: (progress: LayeredProgress) => void): () => void {
    this.progressListeners.add(listener)
    listener(this.progress())
    return () => this.progressListeners.delete(listener)
  }

  advance(ms: number): void {
    this.currentTimeMs = Math.min(this.currentTimeMs + ms, this.durationMs)
    this.emitProgress()
  }

  finish(): void {
    this.currentTimeMs = this.durationMs
    this.emitProgress()
    this.setState('ended')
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
    this.state = state
    for (const listener of this.listeners) listener(state)
  }
}
