export interface PickedAudioFile {
  fileName: string
  mimeType: string
  sizeBytes: number
  bytes: ArrayBuffer
}

export interface PickedLrcFile {
  fileName: string
  text: string
}

export interface LocalFilePicker {
  pickAudio(): Promise<PickedAudioFile | null>
  pickLrc(): Promise<PickedLrcFile | null>
}
