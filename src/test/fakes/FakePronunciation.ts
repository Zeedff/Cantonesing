import {
  DEFAULT_SPEECH_SETTINGS,
  type PronunciationSource,
  type PronunciationTarget,
  type RecordedClip,
  type SpeechSettings,
  type SpeechSettingsStore,
} from '@domain'

export const FAKE_PRONUNCIATION_CLIP: RecordedClip = {
  bytes: new Uint8Array([7, 7, 7]).buffer,
  mimeType: 'audio/wav',
  durationMs: 800,
  sampleRate: 24000,
  channelCount: 1,
}

export class FakePronunciationSource implements PronunciationSource {
  readonly id: string
  readonly targets: PronunciationTarget[] = []
  clip: RecordedClip = FAKE_PRONUNCIATION_CLIP
  failWith: Error | null = null

  constructor(id = 'fake-pronunciation') {
    this.id = id
  }

  async synthesize(target: PronunciationTarget): Promise<RecordedClip> {
    this.targets.push(target)
    if (this.failWith) throw this.failWith
    return this.clip
  }
}

export class FakeSpeechSettingsStore implements SpeechSettingsStore {
  settings: SpeechSettings = { ...DEFAULT_SPEECH_SETTINGS }

  load(): SpeechSettings {
    return { ...this.settings }
  }

  save(settings: SpeechSettings): void {
    this.settings = { ...settings }
  }

  clearAzureKey(): SpeechSettings {
    this.settings = { ...this.settings, azureKey: '' }
    return this.load()
  }
}
