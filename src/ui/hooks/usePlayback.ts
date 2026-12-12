import type { AudioPlayback, PlaybackState, Recording } from '@domain'
import { useCallback, useEffect, useState } from 'react'
import { actionErrorMessage } from '../lib/messages'

export interface PlaybackController {
  state: PlaybackState
  activeId: string | null
  error: string | null
  toggle: (recording: Recording) => Promise<void>
  stop: () => void
  clearError: () => void
}

export function usePlayback(playback: AudioPlayback): PlaybackController {
  const [state, setState] = useState<PlaybackState>(() => playback.getState())
  const [activeId, setActiveId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsubscribe = playback.subscribe((next) => {
      setState(next)
      if (next === 'ended' || next === 'idle') setActiveId(null)
    })

    return () => {
      unsubscribe()
      playback.stop()
    }
  }, [playback])

  const toggle = useCallback(
    async (recording: Recording): Promise<void> => {
      setError(null)

      if (activeId === recording.id && (state === 'playing' || state === 'loading')) {
        playback.stop()
        setActiveId(null)
        return
      }

      try {
        await playback.play(recording)
        setActiveId(recording.id)
      } catch (playError) {
        setActiveId(null)
        setError(actionErrorMessage(playError))
      }
    },
    [activeId, playback, state],
  )

  const stop = useCallback(() => {
    playback.stop()
    setActiveId(null)
  }, [playback])

  const clearError = useCallback(() => setError(null), [])

  return { state, activeId, error, toggle, stop, clearError }
}
