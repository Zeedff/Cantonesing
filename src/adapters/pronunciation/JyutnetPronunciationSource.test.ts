import { PronunciationError } from '@domain'
import { describe, expect, it, vi } from 'vitest'
import { JyutnetPronunciationSource } from './JyutnetPronunciationSource'

function fakeFetch() {
  return vi.fn(async (input: string | URL | Request) => {
    const url = input.toString()
    if (url.includes('missing9.opus')) return new Response(null, { status: 404 })
    return new Response(new Uint8Array([1, 2, 3, 4]).buffer, { status: 200 })
  })
}


function fakeContext(sampleRate = 24000) {
  return {
    decodeAudioData: vi.fn(async (bytes: ArrayBuffer) => {
      const length = bytes.byteLength
      return {
        length,
        sampleRate,
        getChannelData: () => new Float32Array(length),
      } as unknown as AudioBuffer
    }),
    state: 'running',
  } as unknown as AudioContext
}

describe('JyutnetPronunciationSource', () => {
  it('renders a trimmed single-syllable WAV and fetches the right file', async () => {
    const fetchImpl = fakeFetch()
    const source = new JyutnetPronunciationSource({
      baseUrl: 'http://test/audio/jyutnet/',
      fetchImpl: fetchImpl as unknown as typeof fetch,
      audioContextFactory: () => fakeContext(1000),
    })

    const clip = await source.synthesize({
      kind: 'character',
      char: '你',
      reading: 'nei5',
    })

    expect(clip.mimeType).toBe('audio/wav')
    expect(String.fromCharCode(...new Uint8Array(clip.bytes, 0, 4))).toBe('RIFF')
    expect(clip.bytes.byteLength).toBeGreaterThan(44)
    expect(fetchImpl).toHaveBeenCalledTimes(1)
    expect(fetchImpl.mock.calls[0][0].toString()).toContain('nei5.opus')
  })


  it('binds fetch to globalThis instead of the adapter instance', async () => {
    const strictFetch = function (this: unknown) {
      if (this !== globalThis) {
        return Promise.reject(new TypeError('Illegal invocation'))
      }
      return Promise.resolve(new Response(new Uint8Array([1]).buffer, { status: 200 }))
    }
    const source = new JyutnetPronunciationSource({
      baseUrl: 'http://test/audio/jyutnet/',
      fetchImpl: strictFetch as unknown as typeof fetch,
      audioContextFactory: () => fakeContext(1000),
    })

    await expect(
      source.synthesize({ kind: 'character', char: '你', reading: 'nei5' }),
    ).resolves.toBeDefined()
  })

  it('reports a missing syllable with a typed error', async () => {
    const source = new JyutnetPronunciationSource({
      baseUrl: 'http://test/audio/jyutnet/',
      fetchImpl: fakeFetch() as unknown as typeof fetch,
    })

    await expect(
      source.synthesize({ kind: 'character', char: '？', reading: 'missing9' }),
    ).rejects.toMatchObject({ pronunciationCode: 'missing-syllable' })
  })

  it('concatenates multiple syllables into a WAV clip', async () => {
    const decodeAudioData = vi.fn(async (bytes: ArrayBuffer) => {
      const length = bytes.byteLength
      const data = new Float32Array(length)
      return {
        length,
        sampleRate: 24000,
        getChannelData: () => data,
      } as unknown as AudioBuffer
    })
    const source = new JyutnetPronunciationSource({
      baseUrl: 'http://test/audio/jyutnet/',
      fetchImpl: fakeFetch() as unknown as typeof fetch,
      gapMs: 0,
      audioContextFactory: () =>
        ({ decodeAudioData, state: 'running' }) as unknown as AudioContext,
    })

    const clip = await source.synthesize({
      kind: 'line',
      text: '銀行',
      syllables: ['ngan4', 'hong4'],
    })

    expect(clip.mimeType).toBe('audio/wav')
    expect(clip.bytes.byteLength).toBe(44 + 8 * 2)
    expect(decodeAudioData).toHaveBeenCalledTimes(2)
  })

  it('turns fetch failures into a network error', async () => {
    const source = new JyutnetPronunciationSource({
      baseUrl: 'http://test/audio/jyutnet/',
      fetchImpl: (async () => {
        throw new Error('offline')
      }) as unknown as typeof fetch,
    })

    await expect(
      source.synthesize({ kind: 'character', char: '你', reading: 'nei5' }),
    ).rejects.toBeInstanceOf(PronunciationError)
  })
})
