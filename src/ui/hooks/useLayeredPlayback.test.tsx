import type { LayeredPlaybackRequest, RecordedClip } from '@domain'
import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { FakeLayeredPlayback } from '../../test/fakes/FakeLayeredPlayback'
import { useLayeredPlayback } from './useLayeredPlayback'

function clip(durationMs: number): RecordedClip {
  return {
    bytes: new ArrayBuffer(4),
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

describe('useLayeredPlayback', () => {
  it('plays, seeks, pauses, resumes, and exposes layered progress', async () => {
    const fake = new FakeLayeredPlayback()
    const { result } = renderHook(() => useLayeredPlayback(fake))

    await act(async () => {
      await result.current.play('full', request())
    })

    expect(result.current.state).toBe('playing')
    expect(result.current.activeKey).toBe('full')
    expect(result.current.durationMs).toBe(8_500)
    expect(fake.lastOptions).toMatchObject({ backingEnabled: true, backingVolume: 0.7 })

    act(() => result.current.seek(2_000))
    expect(result.current.currentTimeMs).toBe(2_000)

    await act(async () => {
      await result.current.toggle()
    })
    expect(result.current.state).toBe('paused')
    expect(result.current.isPlaying).toBe(false)

    await act(async () => {
      await result.current.toggle()
    })
    expect(result.current.state).toBe('playing')
  })

  it('mutes the backing and re-enables it when volume rises', async () => {
    const fake = new FakeLayeredPlayback()
    const { result } = renderHook(() => useLayeredPlayback(fake))

    await act(async () => {
      await result.current.play('line', request())
    })

    act(() => result.current.setBackingEnabled(false))
    expect(result.current.backingEnabled).toBe(false)
    expect(result.current.backingVolume).toBe(0.7)

    act(() => result.current.setBackingVolume(0.25))
    expect(result.current.backingEnabled).toBe(true)
    expect(result.current.backingVolume).toBe(0.25)

    act(() => result.current.setBackingVolume(0))
    expect(result.current.backingEnabled).toBe(false)
    act(() => result.current.setBackingEnabled(true))
    expect(result.current.backingEnabled).toBe(true)
    expect(result.current.backingVolume).toBeCloseTo(0.7)
  })

  it('replays from zero after ending and stops on unmount', async () => {
    const fake = new FakeLayeredPlayback()
    const { result, unmount } = renderHook(() => useLayeredPlayback(fake))

    await act(async () => {
      await result.current.play('full', request())
    })
    act(() => fake.finish())
    expect(result.current.state).toBe('ended')

    await act(async () => {
      await result.current.toggle()
    })
    expect(result.current.state).toBe('playing')
    expect(result.current.currentTimeMs).toBe(0)

    unmount()
    expect(fake.getState()).toBe('idle')
  })
})
