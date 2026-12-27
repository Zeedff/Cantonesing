import { describe, expect, it } from 'vitest'
import { encodeCenteredVocal, encodeMonoWav } from './wav'

describe('encodeMonoWav', () => {
  it('writes a mono 16-bit PCM WAV header and samples', () => {
    const wav = encodeMonoWav(new Float32Array([0, -1, 1]), 24000)
    const view = new DataView(wav)
    const text = (offset: number) =>
      String.fromCharCode(...new Uint8Array(wav, offset, 4))

    expect(text(0)).toBe('RIFF')
    expect(text(8)).toBe('WAVE')
    expect(view.getUint16(22, true)).toBe(1)
    expect(view.getUint32(24, true)).toBe(24000)
    expect(view.getUint16(34, true)).toBe(16)
    expect(view.getUint32(40, true)).toBe(6)
    expect(view.getInt16(44, true)).toBe(0)
    expect(view.getInt16(46, true)).toBe(-32768)
    expect(view.getInt16(48, true)).toBe(32767)
  })
})

describe('encodeCenteredVocal', () => {
  it.each([
    { source: 'mono', channels: [[0.5, -0.5]], expected: [16383, -16384] },
    { source: 'left only', channels: [[0.5, -0.5], [0, 0]], expected: [16383, -16384] },
    { source: 'right only', channels: [[0, 0], [0.5, -0.5]], expected: [16383, -16384] },
    { source: 'stereo', channels: [[0.25, 0], [0.75, -1]], expected: [16383, -16384] },
  ])('duplicates each $source frame in a two-channel WAV', ({ channels, expected }) => {
    const audio = {
      sampleRate: 48000,
      numberOfChannels: channels.length,
      getChannelData: (index: number) => new Float32Array(channels[index]),
    } as AudioBuffer
    const view = new DataView(encodeCenteredVocal(audio))
    expect(view.getUint16(22, true)).toBe(2)
    expect(view.getUint32(24, true)).toBe(48000)
    expect(view.getUint32(28, true)).toBe(192000)
    expect(view.getUint16(32, true)).toBe(4)
    expect(view.getUint32(40, true)).toBe(expected.length * 4)
    expected.forEach((sample, i) => {
      expect(view.getInt16(44 + 4 * i, true)).toBe(sample)
      expect(view.getInt16(46 + 4 * i, true)).toBe(sample)
    })
  })
})
