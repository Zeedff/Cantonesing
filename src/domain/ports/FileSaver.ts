export interface SaveFileInput {
  name: string
  mimeType: string
  bytes: ArrayBuffer
}

export interface FileSaver {
  saveFile(file: SaveFileInput): void
}
