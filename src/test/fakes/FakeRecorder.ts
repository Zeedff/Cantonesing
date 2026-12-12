import type { AudioRecorder, RecordedClip, RecordingOptions } from '@domain'

export const DEFAULT_FAKE_CLIP: RecordedClip = {
  bytes: new Uint8Array([1, 2, 3]).buffer,
  mimeType: 'audio/webm;codecs=opus',
  durationMs: 1000,
  sampleRate: 48000,
  channelCount: 1,
}

export class FakeRecorder implements AudioRecorder {
  private running = false
  private options: RecordingOptions = {}
  clip: RecordedClip = DEFAULT_FAKE_CLIP
  lastOptions: RecordingOptions | null = null

  async start(options: RecordingOptions = {}): Promise<void> {
    this.options = options
    this.lastOptions = options
    this.running = true
  }

  async stop(): Promise<RecordedClip> {
    this.running = false
    return this.clip
  }

  cancel(): void {
    this.running = false
  }

  isRunning(): boolean {
    return this.running
  }

  autoStop(): void {
    this.running = false
    this.options.onAutoStop?.(this.clip)
  }
}
