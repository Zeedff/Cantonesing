import type { RecordedClip } from '@domain'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HtmlAudioPlayback } from './HtmlAudioPlayback'

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = []
  duration = 120
  currentTime = 0
  paused = true
  ended = false
  preservesPitch = true
  playbackRate = 1
  preload = ''
  src: string
  metadataReady = false

  constructor(src: string) {
    super()
    this.src = src
    FakeAudio.instances.push(this)
  }

  play = vi.fn(async () => {
    if (!this.metadataReady) {
      this.dispatchEvent(new Event('emptied'))
      this.metadataReady = true
      this.dispatchEvent(new Event('loadedmetadata'))
    }
    this.paused = false
    this.ended = false
    this.dispatchEvent(new Event('playing'))
  })

  pause = vi.fn(() => {
    this.paused = true
    this.dispatchEvent(new Event('pause'))
  })

  load = vi.fn(() => {
    queueMicrotask(() => {
      if (!this.src) {
        this.dispatchEvent(new Event('error'))
        return
      }
      this.dispatchEvent(new Event('emptied'))
      this.metadataReady = true
      this.dispatchEvent(new Event('loadedmetadata'))
    })
  })

  removeAttribute = vi.fn((name: string) => {
    if (name === 'src') this.src = ''
  })

  finish(): void {
    this.ended = true
    this.paused = true
    this.currentTime = this.duration
    this.dispatchEvent(new Event('ended'))
  }
}

function clip(): RecordedClip {
  return {
    bytes: new Uint8Array([1, 2, 3]).buffer,
    mimeType: 'audio/mpeg',
    durationMs: 120_000,
    sampleRate: null,
    channelCount: null,
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  FakeAudio.instances = []
})

describe('HtmlAudioPlayback', () => {
  it('applies start position and rate when playing a fresh clip', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fresh')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlAudioPlayback()

    await playback.play(clip(), { startAtMs: 1_500, playbackRate: 1.3 })

    expect(playback.getState()).toBe('playing')
    expect(FakeAudio.instances[0].currentTime).toBe(1.5)
    expect(FakeAudio.instances[0].playbackRate).toBeCloseTo(1.3)
    playback.stop()
  })

  it('does not let a superseded load stop newer playback', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    vi.spyOn(URL, 'createObjectURL')
      .mockReturnValueOnce('blob:old')
      .mockReturnValueOnce('blob:new')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlAudioPlayback()
    const oldClip = { ...clip(), bytes: new Uint8Array([1]).buffer }
    const newClip = { ...clip(), bytes: new Uint8Array([2]).buffer }

    const loading = playback.load(oldClip)
    const playing = playback.play(newClip, { startAtMs: 500 })
    await Promise.all([loading, playing])

    expect(playback.getState()).toBe('playing')
    expect(playback.getCurrentTimeMs()).toBe(500)
    playback.stop()
  })

  it('preloads once, seeks before playback, then plays, pauses, resumes, and stops', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:reference')
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlAudioPlayback()
    const file = clip()

    await playback.load(file)

    expect(playback.getState()).toBe('ready')
    expect(playback.getDurationMs()).toBe(120_000)
    expect(createObjectURL).toHaveBeenCalledTimes(1)

    playback.seek(1_500)
    expect(playback.getCurrentTimeMs()).toBe(1_500)
    expect(FakeAudio.instances[0].currentTime).toBe(1.5)

    await playback.play(file)

    expect(playback.getState()).toBe('playing')
    expect(createObjectURL).toHaveBeenCalledTimes(1)

    playback.pause()
    expect(playback.getState()).toBe('paused')

    await playback.resume()
    expect(playback.getState()).toBe('playing')

    FakeAudio.instances[0].finish()
    expect(playback.getState()).toBe('ended')
    expect(revokeObjectURL).not.toHaveBeenCalled()

    playback.seek(30_000)
    expect(playback.getState()).toBe('paused')
    expect(playback.getCurrentTimeMs()).toBe(30_000)

    await playback.play(file)
    expect(playback.getState()).toBe('playing')
    expect(FakeAudio.instances[0].currentTime).toBe(30)

    playback.stop()
    expect(playback.getState()).toBe('idle')
    expect(playback.getCurrentTimeMs()).toBe(0)
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:reference')
  })
})
