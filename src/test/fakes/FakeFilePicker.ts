import type { LocalFilePicker, PickedAudioFile, PickedLrcFile } from '@domain'

export class FakeFilePicker implements LocalFilePicker {
  audio: PickedAudioFile | null = null
  lrc: PickedLrcFile | null = null

  async pickAudio(): Promise<PickedAudioFile | null> {
    return this.audio
  }

  async pickLrc(): Promise<PickedLrcFile | null> {
    return this.lrc
  }
}
