import type { AudioRecorder, RecordedClip } from '@domain'
import { useCallback, useEffect, useRef, useState } from 'react'
import { recorderErrorMessage } from '../lib/messages'

export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'stopping'

export interface RecorderResult {
  lineId: string
  clip: RecordedClip
}

export interface RecorderOptions {
  maxDurationMs?: number
  onAutoStop?: (lineId: string, clip: RecordedClip) => void
}

export interface RecorderController {
  status: RecorderStatus
  activeLineId: string | null
  elapsedMs: number
  level: number
  error: string | null
  start: (lineId: string) => Promise<void>
  stop: () => Promise<RecorderResult | null>
  clearError: () => void
}

export function useRecorder(recorder: AudioRecorder, options: RecorderOptions = {}): RecorderController {
  const [status, setStatusState] = useState<RecorderStatus>('idle')
  const [activeLineId, setActiveLineId] = useState<string | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [level, setLevel] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const statusRef = useRef<RecorderStatus>('idle')
  const activeLineRef = useRef<string | null>(null)
  const onAutoStopRef = useRef(options.onAutoStop)
  const maxDurationRef = useRef(options.maxDurationMs)

  useEffect(() => {
    onAutoStopRef.current = options.onAutoStop
    maxDurationRef.current = options.maxDurationMs
  }, [options.onAutoStop, options.maxDurationMs])

  const setStatus = useCallback((next: RecorderStatus) => {
    statusRef.current = next
    setStatusState(next)
  }, [])

  const start = useCallback(
    async (lineId: string): Promise<void> => {
      if (statusRef.current !== 'idle') return

      activeLineRef.current = lineId
      setActiveLineId(lineId)
      setError(null)
      setElapsedMs(0)
      setLevel(0)
      setStatus('requesting')

      try {
        await recorder.start({
          maxDurationMs: maxDurationRef.current,
          onLevel: setLevel,
          onElapsed: setElapsedMs,
          onAutoStop: (clip) => {
            const stoppedLineId = activeLineRef.current
            activeLineRef.current = null
            setActiveLineId(null)
            setLevel(0)
            setStatus('idle')
            if (stoppedLineId) onAutoStopRef.current?.(stoppedLineId, clip)
          },
        })
        setStatus('recording')
      } catch (startError) {
        activeLineRef.current = null
        setActiveLineId(null)
        setLevel(0)
        setStatus('idle')
        setError(recorderErrorMessage(startError))
      }
    },
    [recorder, setStatus],
  )

  const stop = useCallback(async (): Promise<RecorderResult | null> => {
    if (statusRef.current !== 'recording') return null

    setStatus('stopping')
    try {
      const clip = await recorder.stop()
      const lineId = activeLineRef.current
      activeLineRef.current = null
      setActiveLineId(null)
      setLevel(0)
      setStatus('idle')
      return lineId ? { lineId, clip } : null
    } catch (stopError) {
      activeLineRef.current = null
      setActiveLineId(null)
      setLevel(0)
      setStatus('idle')
      setError(recorderErrorMessage(stopError))
      return null
    }
  }, [recorder, setStatus])

  const clearError = useCallback(() => setError(null), [])

  useEffect(
    () => () => {
      recorder.cancel()
      activeLineRef.current = null
    },
    [recorder],
  )

  return { status, activeLineId, elapsedMs, level, error, start, stop, clearError }
}
