import type { AudioPlayback, PlaybackState, RecordedClip } from '@domain'

export class FakePlayer implements AudioPlayback {
  private state: PlaybackState = 'idle'
  private readonly listeners = new Set<(state: PlaybackState) => void>()
  lastPlayed: RecordedClip | null = null

  async play(clip: RecordedClip): Promise<void> {
    this.lastPlayed = clip
    this.setState('playing')
  }

  stop(): void {
    this.setState('idle')
  }

  getState(): PlaybackState {
    return this.state
  }

  subscribe(listener: (state: PlaybackState) => void): () => void {
    this.listeners.add(listener)
    listener(this.state)
    return () => this.listeners.delete(listener)
  }

  private setState(state: PlaybackState): void {
    this.state = state
    for (const listener of this.listeners) listener(state)
  }
}
