import type { AudioPlayback, PlaybackState, RecordedClip, ReferenceTrack } from '@domain'
import { useCallback, useEffect, useState } from 'react'
import { actionErrorMessage } from '../lib/messages'

export interface ReferencePlaybackController {
  state: PlaybackState
  currentTimeMs: number
  durationMs: number | null
  error: string | null
  isPlaying: boolean
  toggle: () => Promise<void>
  playAt: (timeMs: number) => Promise<boolean>
  getCurrentTimeMs: () => number
  seek: (timeMs: number) => void
  stop: () => void
  clearError: () => void
}

function clipFor(track: ReferenceTrack): RecordedClip {
  return {
    bytes: track.bytes,
    mimeType: track.mimeType,
    durationMs: track.durationMs ?? 0,
    sampleRate: null,
    channelCount: null,
  }
}

export function useReferencePlayback(
  playback: AudioPlayback,
  track: ReferenceTrack | null,
): ReferencePlaybackController {
  const [state, setState] = useState<PlaybackState>(() => playback.getState())
  const [currentTimeMs, setCurrentTimeMs] = useState(() => playback.getCurrentTimeMs())
  const [durationMs, setDurationMs] = useState<number | null>(() => playback.getDurationMs())
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribeState = playback.subscribe(setState)
    const unsubscribeProgress = playback.subscribeProgress((progress) => {
      setCurrentTimeMs(progress.currentTimeMs)
      setDurationMs(progress.durationMs)
    })
    return () => {
      unsubscribeState()
      unsubscribeProgress()
      playback.stop()
    }
  }, [playback])

  useEffect(() => {
    if (!track) {
      playback.stop()
      return
    }

    let cancelled = false
    playback.load(clipFor(track)).catch((loadError: unknown) => {
      if (!cancelled) setError(actionErrorMessage(loadError))
    })
    return () => {
      cancelled = true
    }
  }, [playback, track])

  const toggle = useCallback(async (): Promise<void> => {
    if (!track) return
    setError(null)

    try {
      if (state === 'playing') {
        playback.pause()
        return
      }
      if (state === 'paused') {
        await playback.resume()
        return
      }
      await playback.play(clipFor(track), {
        startAtMs: state === 'ended' ? 0 : currentTimeMs,
      })
    } catch (playError) {
      setError(actionErrorMessage(playError))
    }
  }, [currentTimeMs, playback, state, track])

  const playAt = useCallback(
    async (timeMs: number): Promise<boolean> => {
      if (!track) return false
      setError(null)
      try {
        await playback.play(clipFor(track), { startAtMs: timeMs })
        return true
      } catch (playError) {
        setError(actionErrorMessage(playError))
        return false
      }
    },
    [playback, track],
  )

  const getCurrentTimeMs = useCallback(() => playback.getCurrentTimeMs(), [playback])

  const seek = useCallback(
    (timeMs: number): void => {
      setError(null)
      playback.seek(timeMs)
    },
    [playback],
  )

  const stop = useCallback((): void => {
    playback.stop()
  }, [playback])

  const clearError = useCallback(() => setError(null), [])

  return {
    state,
    currentTimeMs,
    durationMs,
    error,
    isPlaying: state === 'playing',
    toggle,
    playAt,
    getCurrentTimeMs,
    seek,
    stop,
    clearError,
  }
}
