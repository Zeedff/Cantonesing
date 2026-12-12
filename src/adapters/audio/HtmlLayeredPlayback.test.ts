import type { LayeredPlaybackRequest, RecordedClip } from '@domain'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HtmlLayeredPlayback } from './HtmlLayeredPlayback'

class FakeAudio extends EventTarget {
  static instances: FakeAudio[] = []
  static durations: number[] | null = null
  duration = 120
  currentTime = 0
  paused = true
  ended = false
  preservesPitch = true
  volume = 1
  preload = ''
  src: string

  constructor(src: string) {
    super()
    this.src = src
    this.duration =
      FakeAudio.durations?.shift() ?? (FakeAudio.instances.length === 0 ? 10 : 60)
    FakeAudio.instances.push(this)
  }

  play = vi.fn(async () => {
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

function clip(durationMs: number): RecordedClip {
  return {
    bytes: new Uint8Array([1, 2, 3]).buffer,
    mimeType: 'audio/webm;codecs=opus',
    durationMs,
    sampleRate: 48000,
    channelCount: 1,
  }
}

function request(): LayeredPlaybackRequest {
  return {
    vocal: { clip: clip(10_000), startAtMs: 1_500 },
    backing: { clip: clip(60_000), startAtMs: 3_000 },
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  FakeAudio.instances = []
  FakeAudio.durations = null
})

describe('HtmlLayeredPlayback', () => {
  it('starts both layers at their offsets and exposes progress', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:vocal').mockReturnValueOnce('blob:backing')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlLayeredPlayback()

    await playback.play(request(), { backingEnabled: true, backingVolume: 0.7 })

    expect(playback.getState()).toBe('playing')
    expect(playback.getDurationMs()).toBe(8_500)
    expect(createObjectURL).toHaveBeenCalledTimes(2)
    const [vocal, backing] = FakeAudio.instances
    expect(vocal.currentTime).toBe(1.5)
    expect(backing.currentTime).toBe(3)
    expect(backing.volume).toBeCloseTo(0.7)

    playback.seek(2_000)
    expect(playback.getCurrentTimeMs()).toBe(2_000)
    expect(vocal.currentTime).toBe(3.5)
    expect(backing.currentTime).toBe(5)

    playback.setBackingVolume(0.3)
    expect(backing.volume).toBeCloseTo(0.3)
    playback.setBackingEnabled(false)
    expect(backing.volume).toBe(0)
    playback.setBackingVolume(0.2)
    expect(backing.volume).toBeCloseTo(0.2)

    vocal.finish()
    expect(playback.getState()).toBe('ended')
    expect(playback.getCurrentTimeMs()).toBe(8_500)
    expect(backing.pause).toHaveBeenCalled()

    playback.stop()
    expect(playback.getState()).toBe('idle')
    expect(revoke).toHaveBeenCalledWith('blob:vocal')
    expect(revoke).toHaveBeenCalledWith('blob:backing')
  })

  it('ignores a pending play that is stopped before metadata arrives', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:vocal').mockReturnValueOnce('blob:backing')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlLayeredPlayback()

    const playing = playback.play(request(), { backingEnabled: true, backingVolume: 0.7 })
    playback.stop()
    await playing

    expect(playback.getState()).toBe('idle')
  })

  it('applies a seek made while metadata is still loading', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:vocal').mockReturnValueOnce('blob:backing')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlLayeredPlayback()

    const playing = playback.play(request(), { backingEnabled: true, backingVolume: 0.7 })
    playback.seek(2_000)
    await playing

    expect(playback.getCurrentTimeMs()).toBe(2_000)
    expect(FakeAudio.instances[0].currentTime).toBe(3.5)
    expect(FakeAudio.instances[1].currentTime).toBe(5)
    playback.stop()
  })

  it('does not reject when the backing duration is unknown', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    FakeAudio.durations = [10, Number.NaN]
    vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:vocal').mockReturnValueOnce('blob:backing')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlLayeredPlayback()

    await playback.play(request(), { backingEnabled: true, backingVolume: 0.7 })

    expect(playback.getState()).toBe('playing')
    expect(FakeAudio.instances[1].currentTime).toBe(3)
    playback.stop()
  })

  it('pauses and resumes both layers', async () => {
    vi.stubGlobal('Audio', FakeAudio)
    vi.spyOn(URL, 'createObjectURL').mockReturnValueOnce('blob:vocal').mockReturnValueOnce('blob:backing')
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => undefined)
    const playback = new HtmlLayeredPlayback()

    await playback.play(request(), { backingEnabled: true, backingVolume: 0.7 })
    const [vocal, backing] = FakeAudio.instances

    playback.pause()
    expect(vocal.pause).toHaveBeenCalled()
    expect(backing.pause).toHaveBeenCalled()
    expect(playback.getState()).toBe('paused')

    await playback.resume()
    expect(playback.getState()).toBe('playing')
  })
})
