import { afterEach, describe, expect, it, vi } from 'vitest'
import { HtmlAudioPlayback } from './HtmlAudioPlayback'
import { HtmlLayeredPlayback } from './HtmlLayeredPlayback'
import { WebAudioMixer } from './WebAudioMixer'

const clip = {
  bytes: new ArrayBuffer(8),
  mimeType: 'audio/mp4',
  durationMs: 5000,
  sampleRate: 48000,
  channelCount: 2,
}
const vocal = { clip, startAtMs: 0 }
const backing = { clip: { ...clip, mimeType: 'audio/mpeg' }, startAtMs: 1000 }

function setup() {
  const node = () => ({ connect: vi.fn(), disconnect: vi.fn() })
  const voice = node()
  const music = node()
  const stereo = node()
  const mono = { ...node(), gain: { value: 1 } }
  const level = { ...node(), gain: { value: 1 } }
  const context = {
    state: 'suspended',
    decodeAudioData: vi.fn().mockRejectedValue(new Error('unsupported container')),
    resume: vi.fn().mockResolvedValue(undefined),
    destination: node(),
    createBufferSource: vi.fn(() => ({
      ...node(), buffer: null, start: vi.fn(), stop: vi.fn(),
    })),
    createMediaElementSource: vi.fn().mockReturnValueOnce(voice).mockReturnValueOnce(music),
    createGain: vi.fn().mockReturnValueOnce(mono).mockReturnValueOnce(level),
    createChannelMerger: vi.fn().mockReturnValue(stereo),
  }
  vi.stubGlobal('AudioContext', vi.fn(function () { return context }))
  class AudioStub extends EventTarget {
    duration = 5
    private position = 0
    get currentTime() { return this.position }
    set currentTime(value: number) {
      this.dispatchEvent(new Event('seeking'))
      this.position = value
      this.dispatchEvent(new Event('seeked'))
    }
    paused = true
    get volume() { return 1 } // iOS may not allow writes to the element volume.
    load() { queueMicrotask(() => this.dispatchEvent(new Event('loadedmetadata'))) }
    async play() {
      this.paused = false
      this.dispatchEvent(new Event('playing'))
    }
    pause() {
      this.paused = true
      this.dispatchEvent(new Event('pause'))
    }
    removeAttribute = vi.fn()
  }
  vi.stubGlobal('Audio', AudioStub)
  vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
  vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
  return { context, mono, stereo, voice, music, level, mixer: new WebAudioMixer() }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('iOS headphone playback', () => {
  const leftOnly = {
    duration: 10,
    numberOfChannels: 2,
    sampleRate: 48000,
    getChannelData: (channel: number) => new Float32Array(channel === 0 ? [0.5, -0.5] : [0, 0]),
  }

  it('restores stereo backing at 100% without creating a second media element source', async () => {
    const { context, mixer, mono: gain } = setup()
    const session = { type: 'auto' }
    vi.stubGlobal('navigator', { audioSession: session })
    const decodedSong = { duration: 60, numberOfChannels: 2 }
    context.decodeAudioData.mockResolvedValueOnce(leftOnly).mockResolvedValueOnce(decodedSong)
    const player = new HtmlLayeredPlayback(mixer)
    const request = { vocal: { ...vocal, startAtMs: 200 }, backing }
    const options = { backingEnabled: true, backingVolume: 0.7 }
    await player.play(request, options)
    expect(session.type).toBe('playback')
    expect(context.createMediaElementSource).not.toHaveBeenCalled()
    const sources = context.createBufferSource.mock.results
    const first = sources[0].value
    expect(first.buffer).toBe(decodedSong)
    expect(first.start).toHaveBeenCalledWith(0, 1)
    expect(first.connect).toHaveBeenCalledWith(gain)
    expect(gain.connect).toHaveBeenCalledWith(context.destination)
    for (const value of [1, 0.3, 0, 1]) {
      player.setBackingVolume(value)
      expect(gain.gain.value).toBe(value)
    }
    expect(sources).toHaveLength(1)
    player.pause()
    expect(first.stop).toHaveBeenCalledOnce()
    player.seek(2000)
    expect(sources).toHaveLength(1)
    await player.resume()
    expect(sources[1].value.start).toHaveBeenCalledWith(0, 3)
    player.seek(3000)
    expect(sources[1].value.stop).toHaveBeenCalledOnce()
    expect(sources[2].value.start).toHaveBeenCalledWith(0, 4)
    player.stop()
    expect(sources[2].value.stop).toHaveBeenCalledOnce()
    expect(session.type).toBe('auto')
    context.decodeAudioData.mockResolvedValueOnce(leftOnly)
    await player.play(request, options)
    expect(context.decodeAudioData).toHaveBeenCalledTimes(3)
    expect(sources[3].value.buffer).toBe(decodedSong)
    player.stop()
  })

  it('never starts a reference which finishes decoding after stop', async () => {
    const { context, mixer } = setup()
    let complete!: (buffer: { duration: number }) => void
    const decoding = new Promise((resolve) => { complete = resolve })
    context.decodeAudioData.mockResolvedValueOnce(leftOnly).mockReturnValueOnce(decoding)
    const player = new HtmlLayeredPlayback(mixer)
    const start = player.play({ vocal, backing }, { backingEnabled: true, backingVolume: 1 })
    await vi.waitFor(() => expect(context.decodeAudioData).toHaveBeenCalledTimes(2))
    player.stop()
    complete({ duration: 20 })
    await start
    expect(context.createBufferSource).not.toHaveBeenCalled()
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })

  it('uses a stereo WAV for the vocal and only routes the backing through Web Audio', async () => {
    const { context, mixer, mono: gain } = setup()
    context.decodeAudioData.mockResolvedValueOnce(leftOnly)
    const player = new HtmlLayeredPlayback(mixer)
    await player.play({ vocal, backing }, { backingEnabled: true, backingVolume: 0.7 })
    expect(context.decodeAudioData).toHaveBeenCalledTimes(2)
    expect(context.decodeAudioData.mock.calls[0][0]).not.toBe(clip.bytes)
    expect(context.createMediaElementSource).toHaveBeenCalledOnce()
    expect(context.createChannelMerger).not.toHaveBeenCalled()
    const sources = vi.mocked(URL.createObjectURL).mock.calls.map(([source]) => source as Blob)
    expect(sources.map((source) => source.type)).toEqual(['audio/wav', 'audio/mpeg'])
    expect(sources[0].size).toBe(52)
    player.setBackingVolume(0)
    expect(gain.gain.value).toBe(0)
    player.setBackingVolume(0.3)
    expect(gain.gain.value).toBe(0.3)
    player.stop()
    expect(URL.revokeObjectURL).toHaveBeenCalledTimes(2)
  })

  it('prepares line playback once and releases the temporary stereo copy', async () => {
    const { context, mixer } = setup()
    context.decodeAudioData.mockResolvedValue(leftOnly)
    const player = new HtmlAudioPlayback(mixer)
    await player.play(clip)
    player.pause()
    await player.resume()
    await player.play(clip)
    expect(context.decodeAudioData).toHaveBeenCalledOnce()
    expect(context.createMediaElementSource).not.toHaveBeenCalled()
    expect(URL.createObjectURL).toHaveBeenCalledWith(expect.objectContaining({ type: 'audio/wav' }))
    player.stop()
    expect(URL.revokeObjectURL).toHaveBeenCalledOnce()
  })

  it('ignores a stale decode after switching from one take to another', async () => {
    const { context, mixer } = setup()
    let complete!: (audio: typeof leftOnly) => void
    context.decodeAudioData.mockReturnValueOnce(new Promise((resolve) => { complete = resolve }))
      .mockResolvedValueOnce(leftOnly)
      .mockResolvedValueOnce({ duration: 60, numberOfChannels: 2 })
    const player = new HtmlLayeredPlayback(mixer)
    const options = { backingEnabled: true, backingVolume: 0.7 }
    const first = player.play({ vocal, backing }, options)
    await player.play({ vocal: { ...vocal, startAtMs: 1500 }, backing }, options)
    complete(leftOnly)
    await first
    expect(player.getCurrentTimeMs()).toBe(0)
    expect(player.getDurationMs()).toBe(3500)
    expect(context.createMediaElementSource).not.toHaveBeenCalled()
    expect(context.createBufferSource).toHaveBeenCalledOnce()
    expect(URL.createObjectURL).toHaveBeenCalledOnce()
    player.stop()
    expect(URL.revokeObjectURL).toHaveBeenCalledOnce()
  })

  it('centers an existing vocal and controls only the stereo reference during playback', async () => {
    const { context, mono, stereo, voice, music, level, mixer } = setup()
    const player = new HtmlLayeredPlayback(mixer)
    const start = player.play({ vocal, backing }, { backingEnabled: true, backingVolume: 0.7 })
    expect(context.resume).toHaveBeenCalledOnce()
    await start
    expect(voice.connect).toHaveBeenCalledWith(mono)
    expect(mono).toMatchObject({
      channelCount: 1, channelCountMode: 'explicit', channelInterpretation: 'speakers',
    })
    expect(context.createChannelMerger).toHaveBeenCalledWith(2)
    expect(mono.connect.mock.calls).toEqual([[stereo, 0, 0], [stereo, 0, 1]])
    expect(stereo.connect).toHaveBeenCalledWith(context.destination)
    expect(music.connect).toHaveBeenCalledWith(level)
    expect(level.connect).toHaveBeenCalledWith(context.destination)
    expect(level.gain.value).toBe(0.7)
    player.seek(1500)
    for (const volume of [1, 0.3, 0, 1]) {
      player.setBackingVolume(volume)
      expect(level.gain.value).toBe(volume)
      expect(mono.gain.value).toBe(1)
      expect(player.getCurrentTimeMs()).toBe(1500)
    }
    player.setBackingEnabled(false)
    expect(level.gain.value).toBe(0)
    player.pause()
    await player.resume()
    expect(level.gain.value).toBe(0)
    player.setBackingEnabled(true)
    expect(level.gain.value).toBe(1)
    player.stop()
    for (const output of [voice, mono, stereo, music, level]) {
      expect(output.disconnect).toHaveBeenCalledOnce()
    }
  })

  it('also centers line practice and reuses its source after pause and replay', async () => {
    const { context, mono, stereo, mixer } = setup()
    const player = new HtmlAudioPlayback(mixer)
    await player.play(clip)
    player.pause()
    await player.resume()
    await player.play(clip)
    expect(context.createMediaElementSource).toHaveBeenCalledOnce()
    expect(mono.connect.mock.calls).toEqual([[stereo, 0, 0], [stereo, 0, 1]])
    expect(context.resume).toHaveBeenCalledTimes(3)
    player.stop()
    expect(stereo.disconnect).toHaveBeenCalledOnce()
  })

  it('disconnects a partial graph if the second audio source fails', async () => {
    const { context, voice, stereo, mixer } = setup()
    context.createMediaElementSource.mockReset().mockReturnValueOnce(voice).mockImplementation(() => {
      throw new Error('source failed')
    })
    const player = new HtmlLayeredPlayback(mixer)
    await expect(player.play({ vocal, backing }, { backingEnabled: true, backingVolume: 1 }))
      .rejects.toThrow('无法同时播放')
    expect(voice.disconnect).toHaveBeenCalledOnce()
    expect(stereo.disconnect).toHaveBeenCalledOnce()
    expect(player.getState()).toBe('idle')
  })
})
