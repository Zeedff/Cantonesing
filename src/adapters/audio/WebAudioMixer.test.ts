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
    resume: vi.fn().mockResolvedValue(undefined),
    destination: node(),
    createMediaElementSource: vi.fn().mockReturnValueOnce(voice).mockReturnValueOnce(music),
    createGain: vi.fn().mockReturnValueOnce(mono).mockReturnValueOnce(level),
    createChannelMerger: vi.fn().mockReturnValue(stereo),
  }
  vi.stubGlobal('AudioContext', vi.fn(function () { return context }))
  class AudioStub extends EventTarget {
    duration = 5
    currentTime = 0
    paused = true
    get volume() { return 1 } // iOS may not allow writes to the element volume.
    load() { queueMicrotask(() => this.dispatchEvent(new Event('loadedmetadata'))) }
    async play() { this.paused = false }
    pause() { this.paused = true }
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
