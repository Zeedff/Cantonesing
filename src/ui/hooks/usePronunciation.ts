import type { PronunciationService } from '@application'
import type { PronunciationResult } from '@domain'
import { useCallback, useRef, useState } from 'react'
import { actionErrorMessage } from '../lib/messages'
import type { PlaybackController } from './usePlayback'

export interface PronunciationController {
  loadingKey: string | null
  error: string | null
  notice: string | null
  playLine: (lineId: string, text: string, syllables: string[]) => Promise<void>
  playCharacter: (
    lineId: string,
    charIndex: number,
    char: string,
    reading: string,
  ) => Promise<void>
  stop: () => void
  clearError: () => void
  clearNotice: () => void
}

export function usePronunciation(
  service: PronunciationService,
  playback: PlaybackController,
  getRate: () => number = () => 1,
  onBeforePlay?: () => void,
): PronunciationController {
  const [loadingKey, setLoadingKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const requestRef = useRef(0)

  const play = useCallback(
    async (key: string, load: () => Promise<PronunciationResult>): Promise<void> => {
      if (playback.activeKey === key && (playback.state === 'playing' || playback.state === 'loading')) {
        playback.stop()
        return
      }

      onBeforePlay?.()
      const requestId = ++requestRef.current
      setLoadingKey(key)
      setError(null)
      setNotice(null)

      try {
        const result = await load()
        if (requestRef.current !== requestId) return

        if (result.fallbackNotice) setNotice(result.fallbackNotice)
        await playback.toggle(key, result.clip, getRate())
      } catch (loadError) {
        if (requestRef.current !== requestId) return
        setError(actionErrorMessage(loadError))
      } finally {
        if (requestRef.current === requestId) setLoadingKey(null)
      }
    },
    [getRate, onBeforePlay, playback],
  )

  const playLine = useCallback(
    async (lineId: string, text: string, syllables: string[]): Promise<void> => {
      const key = `std:line:${lineId}`
      await play(key, () => service.line({ kind: 'line', text, syllables }))
    },
    [play, service],
  )

  const playCharacter = useCallback(
    async (lineId: string, charIndex: number, char: string, reading: string): Promise<void> => {
      const key = `std:char:${lineId}:${charIndex}`
      await play(key, () => service.character({ kind: 'character', char, reading }))
    },
    [play, service],
  )

  const stop = useCallback(() => {
    requestRef.current += 1
    setLoadingKey(null)
    playback.stop()
  }, [playback])

  const clearError = useCallback(() => setError(null), [])
  const clearNotice = useCallback(() => setNotice(null), [])

  return { loadingKey, error, notice, playLine, playCharacter, stop, clearError, clearNotice }
}
