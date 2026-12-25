import { describe, expect, it, vi } from 'vitest'
import { BrowserFilePicker, resolveAudioMimeType } from './BrowserFilePicker'

describe('resolveAudioMimeType', () => {
  it('keeps a declared audio MIME type', () => {
    expect(resolveAudioMimeType('song.mp3', 'audio/mpeg')).toBe('audio/mpeg')
  })

  it('infers a known audio type when the browser reports an empty MIME', () => {
    expect(resolveAudioMimeType('song.m4a', '')).toBe('audio/mp4')
    expect(resolveAudioMimeType('voice.opus', '')).toBe('audio/ogg')
    expect(resolveAudioMimeType('TRACK.FLAC', '')).toBe('audio/flac')
  })

  it('rejects non-audio types and unknown extensions', () => {
    expect(resolveAudioMimeType('song.mp3', 'text/plain')).toBeNull()
    expect(resolveAudioMimeType('notes.txt', '')).toBeNull()
  })
})

function respondToPicker(file: File | null) {
  let accept: string | null | undefined
  vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementationOnce(function (this: HTMLInputElement) {
    accept = this.getAttribute('accept')
    if (file) Object.defineProperty(this, 'files', { value: [file] })
    this.dispatchEvent(new Event(file ? 'change' : 'cancel'))
  })
  return () => accept
}

describe('BrowserFilePicker', () => {
  const ios = new BrowserFilePicker({ filterByType: false })

  it.each([
    ['原曲.MP3', 'application/octet-stream', 'audio/mpeg'],
    ['伴奏.m4a', '', 'audio/mp4'],
  ])('lets iOS Files return %s without filtering by type', async (name, type, mimeType) => {
    const accept = respondToPicker(new File(['data'], name, { type }))
    await expect(ios.pickAudio()).resolves.toMatchObject({ fileName: name, mimeType, sizeBytes: 4 })
    expect(accept()).toBeNull()
    expect(document.querySelector('input[type=file]')).toBeNull()
  })

  it.each(['', 'application/octet-stream', 'text/plain'])('accepts LRC with type "%s" on iOS', async (type) => {
    const text = '[00:01.00]测试'
    const accept = respondToPicker(new File([text], '示例.LRC', { type }))
    await expect(ios.pickLrc()).resolves.toEqual({ fileName: '示例.LRC', text })
    expect(accept()).toBeNull()
  })

  it('rejects wrong files after selection and preserves size limits', async () => {
    respondToPicker(new File(['text'], 'wrong.pdf', { type: 'application/octet-stream' }))
    await expect(ios.pickAudio()).rejects.toThrow('请选择音频文件')
    respondToPicker(new File(['data'], 'wrong.mp3', { type: 'audio/mpeg' }))
    await expect(ios.pickLrc()).rejects.toThrow('LRC')
    respondToPicker(new File(['not timed'], 'notes.txt', { type: 'text/plain' }))
    await expect(ios.pickLrc()).rejects.toThrow('时间戳')
    const audio = new File(['a'], 'big.mp3')
    Object.defineProperty(audio, 'size', { value: 100 * 1024 * 1024 + 1 })
    respondToPicker(audio)
    await expect(ios.pickAudio()).rejects.toThrow('100 MB')
    const lrc = new File(['a'], 'big.lrc')
    Object.defineProperty(lrc, 'size', { value: 2 * 1024 * 1024 + 1 })
    respondToPicker(lrc)
    await expect(ios.pickLrc()).rejects.toThrow('2 MB')
  })

  it('handles cancellation and keeps type filters on other platforms', async () => {
    const filtered = new BrowserFilePicker()
    for (const picker of [ios, filtered]) {
      const audioAccept = respondToPicker(null)
      await expect(picker.pickAudio()).resolves.toBeNull()
      expect(audioAccept()).toBe(picker === ios ? null : 'audio/*')
      const lrcAccept = respondToPicker(null)
      await expect(picker.pickLrc()).resolves.toBeNull()
      expect(lrcAccept()).toBe(picker === ios ? null : '.lrc,text/plain')
    }
    expect(document.querySelector('input[type=file]')).toBeNull()
  })
})
