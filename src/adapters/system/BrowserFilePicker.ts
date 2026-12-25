import { parseLrc, ValidationError, type LocalFilePicker, type PickedAudioFile, type PickedLrcFile } from '@domain'

const MAX_AUDIO_BYTES = 100 * 1024 * 1024
const MAX_LRC_BYTES = 2 * 1024 * 1024

const AUDIO_MIME_BY_EXTENSION: Record<string, string> = {
  aac: 'audio/aac',
  flac: 'audio/flac',
  m4a: 'audio/mp4',
  mp3: 'audio/mpeg',
  mp4: 'audio/mp4',
  oga: 'audio/ogg',
  ogg: 'audio/ogg',
  opus: 'audio/ogg',
  wav: 'audio/wav',
  webm: 'audio/webm',
}

export function resolveAudioMimeType(fileName: string, declared: string): string | null {
  if (declared.startsWith('audio/')) return declared
  if (declared && declared !== 'application/octet-stream') return null
  const extension = /\.([a-z0-9]+)$/i.exec(fileName)?.[1]?.toLowerCase()
  return extension ? (AUDIO_MIME_BY_EXTENSION[extension] ?? null) : null
}

function chooseFile(accept?: string): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    if (accept) input.accept = accept
    input.style.position = 'fixed'
    input.style.left = '-9999px'
    document.body.appendChild(input)

    let settled = false
    let blurred = false
    let focusTimer: ReturnType<typeof setTimeout> | null = null

    const finish = (file: File | null) => {
      if (settled) return
      settled = true
      if (focusTimer) clearTimeout(focusTimer)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('blur', onBlur)
      input.remove()
      resolve(file)
    }

    const onBlur = () => {
      blurred = true
    }

    const onFocus = () => {
      if (!blurred) return
      blurred = false
      focusTimer = setTimeout(() => {
        if (!settled && !input.files?.length) finish(null)
      }, 300)
    }

    input.addEventListener('change', () => finish(input.files?.[0] ?? null))
    input.addEventListener('cancel', () => finish(null))
    window.addEventListener('blur', onBlur)
    window.addEventListener('focus', onFocus)
    input.click()
  })
}

export class BrowserFilePicker implements LocalFilePicker {
  private readonly filterByType: boolean

  constructor({ filterByType = true } = {}) {
    this.filterByType = filterByType
  }

  async pickAudio(): Promise<PickedAudioFile | null> {
    const file = await chooseFile(this.filterByType ? 'audio/*' : undefined)
    if (!file) return null
    const mimeType = resolveAudioMimeType(file.name, file.type)
    if (!mimeType) {
      throw new ValidationError('请选择音频文件（如 MP3、M4A、OGG、WAV）。')
    }
    if (file.size > MAX_AUDIO_BYTES) {
      throw new ValidationError('音频文件超过 100 MB，请选择更小的文件。')
    }
    if (file.size === 0) throw new ValidationError('音频文件是空的。')

    try {
      const bytes = await file.arrayBuffer()
      return {
        fileName: file.name,
        mimeType,
        sizeBytes: bytes.byteLength,
        bytes,
      }
    } catch (error) {
      throw new ValidationError('无法读取这个音频文件，请重试。', { cause: error })
    }
  }

  async pickLrc(): Promise<PickedLrcFile | null> {
    const file = await chooseFile(this.filterByType ? '.lrc,text/plain' : undefined)
    if (!file) return null
    if (!this.filterByType && !/\.(lrc|txt)$/i.test(file.name) && file.type !== 'text/plain') {
      throw new ValidationError('请选择 LRC 歌词文件或带时间戳的 TXT 文件。')
    }
    if (file.size > MAX_LRC_BYTES) throw new ValidationError('LRC 文件超过 2 MB，请检查文件。')

    try {
      const text = await file.text()
      if (!text.trim()) throw new ValidationError('LRC 文件是空的。')
      if (!this.filterByType && !parseLrc(text).lines.length) {
        throw new ValidationError('LRC 中没有可识别的时间戳，请检查文件格式。')
      }
      return { fileName: file.name, text }
    } catch (error) {
      if (error instanceof ValidationError) throw error
      throw new ValidationError('无法读取这个 LRC 文件，请重试。', { cause: error })
    }
  }
}
