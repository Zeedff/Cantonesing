import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ReferenceTrack } from '@domain'
import { FakePlayer } from '../../test/fakes/FakePlayer'
import { useReferencePlayback } from './useReferencePlayback'

function track(overrides: Partial<ReferenceTrack> = {}): ReferenceTrack {
  return {
    songId: 'song-1',
    bytes: new ArrayBuffer(4),
    mimeType: 'audio/mpeg',
    fileName: 'song.mp3',
    durationMs: 3_000,
    sizeBytes: 4,
    lineTimings: [],
    unmatchedLrcCount: 0,
    createdAt: 1,
    updatedAt: 1,
    schemaVersion: 2,
    ...overrides,
  }
}

describe('useReferencePlayback', () => {
  it('preloads, seeks before playback, then plays, pauses, resumes, and reports progress', async () => {
    const player = new FakePlayer()
    const currentTrack = track()
    const { result } = renderHook(() => useReferencePlayback(player, currentTrack))

    expect(result.current.state).toBe('ready')
    act(() => result.current.seek(1_500))
    expect(result.current.currentTimeMs).toBe(1_500)

    await act(async () => {
      await result.current.toggle()
    })
    expect(result.current.isPlaying).toBe(true)
    expect(player.lastPlayed?.mimeType).toBe('audio/mpeg')
    expect(result.current.durationMs).toBe(3_000)

    await act(async () => {
      await result.current.toggle()
    })
    expect(result.current.state).toBe('paused')
    expect(player.pauseCalls).toBe(1)

    await act(async () => {
      await result.current.toggle()
    })
    expect(result.current.state).toBe('playing')
    expect(player.resumeCalls).toBe(1)

    act(() => result.current.seek(600))
    expect(result.current.currentTimeMs).toBe(600)
  })

  it('restarts from zero after the track ends', async () => {
    const player = new FakePlayer()
    const currentTrack = track()
    const { result } = renderHook(() => useReferencePlayback(player, currentTrack))

    await act(async () => {
      await result.current.toggle()
    })
    act(() => player.finish())
    expect(result.current.state).toBe('ended')

    await act(async () => {
      await result.current.toggle()
    })
    expect(player.lastStartAtMs).toBe(0)
    expect(result.current.state).toBe('playing')
  })

  it('stops the shared player when unmounted', async () => {
    const player = new FakePlayer()
    const currentTrack = track()
    const { result, unmount } = renderHook(() => useReferencePlayback(player, currentTrack))

    await act(async () => {
      await result.current.toggle()
    })
    unmount()
    expect(player.getState()).toBe('idle')
  })
})
