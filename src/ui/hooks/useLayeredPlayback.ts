import type {
  LayeredPlayback,
  LayeredPlaybackRequest,
  PlaybackState,
} from '@domain'
import { useCallback, useEffect, useRef, useState } from 'react'
import { actionErrorMessage } from '../lib/messages'

export interface LayeredPlaybackController {
  state: PlaybackState
  activeKey: string | null
  currentTimeMs: number
  durationMs: number
  backingEnabled: boolean
  backingVolume: number
  error: string | null
  isPlaying: boolean
  play: (key: string, request: LayeredPlaybackRequest) => Promise<boolean>
  toggle: () => Promise<void>
  pause: () => void
  seek: (timeMs: number) => void
  stop: () => void
  setBackingEnabled: (enabled: boolean) => void
  setBackingVolume: (volume: number) => void
  clearError: () => void
}

const DEFAULT_BACKING_VOLUME = 0.7

export function useLayeredPlayback(playback: LayeredPlayback): LayeredPlaybackController {
  const [state, setState] = useState<PlaybackState>(() => playback.getState())
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [currentTimeMs, setCurrentTimeMs] = useState(0)
  const [durationMs, setDurationMs] = useState(0)
  const [backingEnabled, setBackingEnabledState] = useState(true)
  const [backingVolume, setBackingVolumeState] = useState(DEFAULT_BACKING_VOLUME)
  const [error, setError] = useState<string | null>(null)
  const lastRequestRef = useRef<LayeredPlaybackRequest | null>(null)
  const playRequestRef = useRef(0)

  useEffect(() => {
    const unsubscribeState = playback.subscribe(setState)
    const unsubscribeProgress = playback.subscribeProgress((progress) => {
      setCurrentTimeMs(progress.currentTimeMs)
      setDurationMs(progress.durationMs)
      setBackingEnabledState(progress.backingEnabled)
      setBackingVolumeState(progress.backingVolume)
    })
    return () => {
      unsubscribeState()
      unsubscribeProgress()
      playback.stop()
    }
  }, [playback])

  const play = useCallback(
    async (key: string, request: LayeredPlaybackRequest): Promise<boolean> => {
      const requestId = ++playRequestRef.current
      setError(null)
      lastRequestRef.current = request
      try {
        await playback.play(request, { backingEnabled, backingVolume })
        if (requestId !== playRequestRef.current) return false
        setActiveKey(key)
        return true
      } catch (playError) {
        if (requestId !== playRequestRef.current) return false
        setActiveKey(null)
        setError(actionErrorMessage(playError))
        return false
      }
    },
    [backingEnabled, backingVolume, playback],
  )

  const toggle = useCallback(async (): Promise<void> => {
    setError(null)
    if (state === 'loading') return
    if (state === 'playing') {
      playback.pause()
      return
    }
    if (state === 'paused') {
      try {
        await playback.resume()
      } catch (resumeError) {
        setError(actionErrorMessage(resumeError))
      }
      return
    }
    const request = lastRequestRef.current
    if (!request) return
    const requestId = ++playRequestRef.current
    try {
      await playback.play(request, { backingEnabled, backingVolume })
      if (requestId !== playRequestRef.current) return
      setActiveKey((current) => current ?? 'take')
    } catch (playError) {
      if (requestId !== playRequestRef.current) return
      setError(actionErrorMessage(playError))
    }
  }, [backingEnabled, backingVolume, playback, state])

  const pause = useCallback(() => {
    playback.pause()
  }, [playback])

  const seek = useCallback(
    (timeMs: number): void => {
      playback.seek(timeMs)
    },
    [playback],
  )

  const stop = useCallback((): void => {
    playRequestRef.current += 1
    playback.stop()
    setActiveKey(null)
    setError(null)
  }, [playback])

  const setBackingEnabled = useCallback(
    (enabled: boolean): void => {
      setBackingEnabledState(enabled)
      playback.setBackingEnabled(enabled)
    },
    [playback],
  )

  const setBackingVolume = useCallback(
    (volume: number): void => {
      setBackingVolumeState(volume)
      playback.setBackingVolume(volume)
    },
    [playback],
  )

  const clearError = useCallback(() => setError(null), [])

  return {
    state,
    activeKey,
    currentTimeMs,
    durationMs,
    backingEnabled,
    backingVolume,
    error,
    isPlaying: state === 'playing',
    play,
    toggle,
    pause,
    seek,
    stop,
    setBackingEnabled,
    setBackingVolume,
    clearError,
  }
}
