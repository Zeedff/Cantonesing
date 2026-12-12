import { describe, expect, it } from 'vitest'
import { encodeMonoWav } from './wav'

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
