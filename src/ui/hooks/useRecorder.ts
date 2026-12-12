import type { AudioRecorder, RecordedClip } from '@domain'
import { useCallback, useEffect, useRef, useState } from 'react'
import { recorderErrorMessage } from '../lib/messages'

export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'stopping'

export const FULL_RECORDING_TARGET = 'full' as const
export const REFERENCE_FULL_RECORDING_TARGET = 'reference-full' as const

export type RecorderTarget =
  | typeof FULL_RECORDING_TARGET
  | typeof REFERENCE_FULL_RECORDING_TARGET
  | `line:${string}`

export function lineRecordingTarget(lineId: string): RecorderTarget {
  return `line:${lineId}`
}

export interface RecorderResult {
  target: RecorderTarget
  clip: RecordedClip
}

export interface RecorderStartOptions {
  maxDurationMs?: number
}

export interface RecorderOptions {
  onAutoStop?: (target: RecorderTarget, clip: RecordedClip) => void
}

export interface RecorderController {
  status: RecorderStatus
  activeTarget: RecorderTarget | null
  elapsedMs: number
  level: number
  error: string | null
  start: (target: RecorderTarget, options?: RecorderStartOptions) => Promise<boolean>
  stop: () => Promise<RecorderResult | null>
  cancel: () => void
  clearError: () => void
}

export function useRecorder(recorder: AudioRecorder, options: RecorderOptions = {}): RecorderController {
  const [status, setStatusState] = useState<RecorderStatus>('idle')
  const [activeTarget, setActiveTarget] = useState<RecorderTarget | null>(null)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [level, setLevel] = useState(0)
  const [error, setError] = useState<string | null>(null)

  const statusRef = useRef<RecorderStatus>('idle')
  const activeTargetRef = useRef<RecorderTarget | null>(null)
  const onAutoStopRef = useRef(options.onAutoStop)

  useEffect(() => {
    onAutoStopRef.current = options.onAutoStop
  }, [options.onAutoStop])

  const setStatus = useCallback((next: RecorderStatus) => {
    statusRef.current = next
    setStatusState(next)
  }, [])

  const start = useCallback(
    async (target: RecorderTarget, startOptions: RecorderStartOptions = {}): Promise<boolean> => {
      if (statusRef.current !== 'idle') return false

      activeTargetRef.current = target
      setActiveTarget(target)
      setError(null)
      setElapsedMs(0)
      setLevel(0)
      setStatus('requesting')

      try {
        await recorder.start({
          maxDurationMs: startOptions.maxDurationMs,
          onLevel: setLevel,
          onElapsed: setElapsedMs,
          onAutoStop: (clip) => {
            const stoppedTarget = activeTargetRef.current
            activeTargetRef.current = null
            setActiveTarget(null)
            setLevel(0)
            setStatus('idle')
            if (stoppedTarget) onAutoStopRef.current?.(stoppedTarget, clip)
          },
        })
        setStatus('recording')
        return true
      } catch (startError) {
        activeTargetRef.current = null
        setActiveTarget(null)
        setLevel(0)
        setStatus('idle')
        setError(recorderErrorMessage(startError))
        return false
      }
    },
    [recorder, setStatus],
  )

  const stop = useCallback(async (): Promise<RecorderResult | null> => {
    if (statusRef.current !== 'recording') return null

    setStatus('stopping')
    try {
      const clip = await recorder.stop()
      const target = activeTargetRef.current
      activeTargetRef.current = null
      setActiveTarget(null)
      setLevel(0)
      setStatus('idle')
      return target ? { target, clip } : null
    } catch (stopError) {
      activeTargetRef.current = null
      setActiveTarget(null)
      setLevel(0)
      setStatus('idle')
      setError(recorderErrorMessage(stopError))
      return null
    }
  }, [recorder, setStatus])

  const cancel = useCallback(() => {
    recorder.cancel()
    activeTargetRef.current = null
    setActiveTarget(null)
    setLevel(0)
    setStatus('idle')
  }, [recorder, setStatus])

  const clearError = useCallback(() => setError(null), [])

  useEffect(
    () => () => {
      recorder.cancel()
      activeTargetRef.current = null
    },
    [recorder],
  )

  return { status, activeTarget, elapsedMs, level, error, start, stop, cancel, clearError }
}
