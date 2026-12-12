import { describe, expect, it } from 'vitest'
import { resolveAudioMimeType } from './BrowserFilePicker'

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
