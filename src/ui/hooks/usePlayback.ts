import type { AudioPlayback, PlaybackState, RecordedClip } from '@domain'
import { useCallback, useEffect, useState } from 'react'
import { actionErrorMessage } from '../lib/messages'

export interface PlaybackController {
  state: PlaybackState
  activeKey: string | null
  error: string | null
  toggle: (
    key: string,
    clip: RecordedClip,
    playbackRate?: number,
    startAtMs?: number,
  ) => Promise<void>
  stop: () => void
  clearError: () => void
}

export function usePlayback(playback: AudioPlayback): PlaybackController {
  const [state, setState] = useState<PlaybackState>(() => playback.getState())
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = playback.subscribe((next) => {
      setState(next)
      if (next === 'ended' || next === 'idle') setActiveKey(null)
    })

    return () => {
      unsubscribe()
      playback.stop()
    }
  }, [playback])

  const toggle = useCallback(
    async (
      key: string,
      clip: RecordedClip,
      playbackRate = 1,
      startAtMs = 0,
    ): Promise<void> => {
      setError(null)

      if (activeKey === key && (state === 'playing' || state === 'loading')) {
        playback.stop()
        setActiveKey(null)
        return
      }

      try {
        await playback.play(clip, { playbackRate, startAtMs })
        setActiveKey(key)
      } catch (playError) {
        setActiveKey(null)
        setError(actionErrorMessage(playError))
      }
    },
    [activeKey, playback, state],
  )

  const stop = useCallback(() => {
    playback.stop()
    setActiveKey(null)
  }, [playback])

  const clearError = useCallback(() => setError(null), [])

  return { state, activeKey, error, toggle, stop, clearError }
}
