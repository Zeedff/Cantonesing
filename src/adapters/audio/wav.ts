/** Encodes mono float samples as a 16-bit PCM WAV. */
export function encodeMonoWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  return encodePcm(samples, sampleRate, 1)
}

/** Render an ephemeral two-channel copy. Never edit the stored recording. */
export function encodeCenteredVocal(audio: AudioBuffer): ArrayBuffer {
  const left = audio.getChannelData(0)
  if (audio.numberOfChannels === 1) return encodePcm(left, audio.sampleRate, 2)
  const right = audio.getChannelData(1)
  // Some wired inputs record only one active channel. Avoid halving its level.
  let leftPeak = 0
  let rightPeak = 0
  for (let i = 0; i < left.length; i++) {
    leftPeak = Math.max(leftPeak, Math.abs(left[i]))
    rightPeak = Math.max(rightPeak, Math.abs(right[i]))
  }
  if (rightPeak <= leftPeak * 0.01) return encodePcm(left, audio.sampleRate, 2)
  if (leftPeak <= rightPeak * 0.01) return encodePcm(right, audio.sampleRate, 2)
  return encodePcm(left, audio.sampleRate, 2, right)
}

function encodePcm(
  samples: Float32Array,
  sampleRate: number,
  channels: 1 | 2,
  other?: Float32Array,
): ArrayBuffer {
  const bytesPerSample = 2
  const blockAlign = channels * bytesPerSample
  const dataSize = samples.length * blockAlign
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeString = (offset: number, value: string) => {
    for (let i = 0; i < value.length; i += 1) view.setUint8(offset + i, value.charCodeAt(i))
  }

  writeString(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeString(8, 'WAVE')
  writeString(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true) // PCM
  view.setUint16(22, channels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  writeString(36, 'data')
  view.setUint32(40, dataSize, true)

  let offset = 44
  for (let i = 0; i < samples.length; i++) {
    const sample = other ? (samples[i] + other[i]) / 2 : samples[i]
    const clamped = Math.max(-1, Math.min(1, sample))
    const pcm = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff
    view.setInt16(offset, pcm, true)
    if (channels === 2) view.setInt16(offset + bytesPerSample, pcm, true)
    offset += blockAlign
  }

  return buffer
}
