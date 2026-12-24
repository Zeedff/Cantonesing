import type { StudyView } from '@application'
import {
  activeLineIdAt,
  type AnnotatedChar,
  type LineTiming,
  type PickedAudioFile,
  type PickedLrcFile,
  type RecordedClip,
  type Recording,
  type ReferenceSync,
  type ReferenceTrack,
} from '@domain'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ReferenceTakeBar,
  type ActiveTakeSummary,
} from '../components/audio/ReferenceTakeBar'
import { JyutpingText } from '../components/lyrics/JyutpingText'
import { LyricsDialog } from '../components/song/LyricsDialog'
import { ToneLegend } from '../components/lyrics/ToneLegend'
import { PronunciationSettingsDialog } from '../components/settings/PronunciationSettingsDialog'
import {
  PracticeModeSwitch,
  type WorkspaceNavigationState,
} from '../components/navigation/PracticeModeSwitch'
import { WorkspaceMenu } from '../components/navigation/WorkspaceMenu'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ErrorBanner } from '../components/ui/ErrorBanner'
import { Icon } from '../components/ui/Icon'
import { useLayeredPlayback } from '../hooks/useLayeredPlayback'
import { usePlayback } from '../hooks/usePlayback'
import { usePronunciation } from '../hooks/usePronunciation'
import {
  REFERENCE_FULL_RECORDING_TARGET,
  lineRecordingTarget,
  useRecorder,
  type RecorderTarget,
} from '../hooks/useRecorder'
import {
  actionErrorMessage,
  formatDuration,
  recordingDurationMs,
} from '../lib/messages'
import { useSongWorkspace } from '../hooks/useSongWorkspace'
import { useServices } from '../providers/useServices'
import {
  getCachedReferenceTrack,
  getCachedStudyView,
  setCachedReferenceTrack,
  setCachedStudyView,
} from '../state/workspaceCache'
import styles from './ReferenceTrackPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

interface SeekStyle extends CSSProperties {
  '--seek'?: string
}

interface ActiveTakeState extends ActiveTakeSummary {
  key: string
  startMs: number
}

type PendingRecord =
  | { kind: 'full'; anchorMs: number }
  | {
      kind: 'line'
      lineId: string
      anchorMs: number
      previousId?: string
      label: string
    }

type RecordingContext =
  | { kind: 'full'; previousId?: string }
  | { kind: 'line'; lineId: string; previousId?: string }

const TAKE_PRE_ROLL_MS = 1_500
const FULL_TAKE_MAX_DURATION_MS = 5 * 60 * 1000
const LINE_TAKE_MAX_DURATION_MS = 60_000

function recordingClip(recording: Recording): RecordedClip {
  return {
    bytes: recording.bytes,
    mimeType: recording.mimeType,
    durationMs: recording.durationMs,
    sampleRate: recording.sampleRate,
    channelCount: recording.channelCount,
    autoStopped: recording.autoStopped,
  }
}

function trackClip(track: ReferenceTrack): RecordedClip {
  return {
    bytes: track.bytes,
    mimeType: track.mimeType,
    durationMs: track.durationMs ?? 0,
    sampleRate: null,
    channelCount: null,
  }
}

export function ReferenceTrackPage() {
  const services = useServices()
  const navigate = useNavigate()
  const location = useLocation()
  const { songId } = useParams<{ songId: string }>()
  const navigationState = location.state as WorkspaceNavigationState | null

  const cachedView = songId ? getCachedStudyView(songId) : null
  const cachedTrack = songId
    ? getCachedReferenceTrack(songId)
    : { known: false, track: null as ReferenceTrack | null }
  const cachedTrackKnown = cachedTrack.known || cachedView?.hasReferenceTrack === false
  const { referencePlayback: playback, track, setTrack } = useSongWorkspace()
  const [view, setView] = useState<StudyView | null>(cachedView)
  const [status, setStatus] = useState<LoadStatus>(
    cachedView && cachedTrackKnown ? 'ready' : 'loading',
  )
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [actionError, setActionError] = useState<string | null>(null)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [pendingAudio, setPendingAudio] = useState<PickedAudioFile | null>(null)
  const [pendingLrc, setPendingLrc] = useState<PickedLrcFile | null>(null)
  const [importing, setImporting] = useState(false)
  const [removeOpen, setRemoveOpen] = useState(false)
  const [removing, setRemoving] = useState(false)

  const [activeTake, setActiveTake] = useState<ActiveTakeState | null>(null)
  const [pendingRecord, setPendingRecord] = useState<PendingRecord | null>(null)
  const [recordingLabel, setRecordingLabel] = useState<string | null>(null)
  const [recordingReady, setRecordingReady] = useState(false)
  const [savingTake, setSavingTake] = useState(false)
  const [deleteFullOpen, setDeleteFullOpen] = useState(false)
  const [deletingFull, setDeletingFull] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const [trackDetailsOpen, setTrackDetailsOpen] = useState(false)
  const [dockHeight, setDockHeight] = useState(0)
  const [clearOpen, setClearOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [clearNotice, setClearNotice] = useState<string | null>(null)

  const layered = useLayeredPlayback(services.layeredPlayback)
  const standardPlayback = usePlayback(services.pronunciationPlayback)
  const pronunciation = usePronunciation(
    services.pronunciation,
    standardPlayback,
    () => services.speechSettings.load().pronunciationRate,
  )
  const recorder = useRecorder(services.recorder, {
    onAutoStop: (_target, clip) => {
      playback.stop()
      void finishRecording(_target, clip)
    },
  })

  const lineRefs = useRef(new Map<string, HTMLElement>())
  const manualScrollRef = useRef(false)
  const programmaticScrollRef = useRef(false)
  const programmaticScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const segmentEndRef = useRef<number | null>(null)
  const segmentRequestRef = useRef(0)
  const segmentStartRef = useRef<number | null>(null)
  const segmentArmedRef = useRef(false)
  const takeRequestRef = useRef(0)
  const recordingSessionRef = useRef(0)
  const recordingContextRef = useRef<RecordingContext | null>(null)
  const takeSyncRef = useRef<ReferenceSync | null>(null)
  const finishingRef = useRef(false)
  const dockRef = useRef<HTMLDivElement | null>(null)

  const fullTake = view?.recordings.find(
    (recording) => recording.kind === 'user' && recording.scope.kind === 'reference-full',
  )
  const busy = recorder.status !== 'idle' || savingTake || deletingFull || clearing || importing || removing
  const hasStaleSync = Boolean(
    track &&
      view?.recordings.some(
        (recording) =>
          recording.referenceSync &&
          recording.referenceSync.referenceTrackUpdatedAt !== track.updatedAt,
      ),
  )

  const takeTimelineMs = activeTake
    ? activeTake.startMs + layered.currentTimeMs
    : playback.currentTimeMs
  const activeLineId = track
    ? activeLineIdAt(track.lineTimings, takeTimelineMs)
    : null

  useEffect(() => {
    let cancelled = false
    if (!songId) return

    const currentView = getCachedStudyView(songId)
    const currentTrack = getCachedReferenceTrack(songId)
    const trackKnown =
      currentTrack.known || currentView?.hasReferenceTrack === false
    if (reloadKey === 0 && currentView && trackKnown) return

    const viewRequest =
      currentView && reloadKey === 0
        ? Promise.resolve(currentView)
        : services.getStudyView(songId)
    const trackRequest =
      trackKnown && reloadKey === 0
        ? Promise.resolve(currentTrack.track)
        : services.getReferenceTrack(songId)

    Promise.all([viewRequest, trackRequest])
      .then(([nextView, nextTrack]) => {
        if (cancelled) return
        setCachedStudyView(songId, nextView)
        setCachedReferenceTrack(songId, nextTrack)
        setView(nextView)
        setTrack(nextTrack)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(actionErrorMessage(error))
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [services, setTrack, songId, reloadKey])

  useEffect(() => {
    if (!view) return
    document.title = `原曲跟唱 · ${view.song.title} · CantoneSing`
    return () => {
      document.title = 'CantoneSing'
    }
  }, [view])

  function markManualScroll(): void {
    manualScrollRef.current = true
    programmaticScrollRef.current = false
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current)
  }

  useEffect(() => {
    const onScroll = () => {
      if (!programmaticScrollRef.current) markManualScroll()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(
    () => () => {
      if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (!activeLineId || manualScrollRef.current) return
    const node = lineRefs.current.get(activeLineId)
    if (!node) return
    const reduceMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    programmaticScrollRef.current = true
    if (programmaticScrollTimer.current) clearTimeout(programmaticScrollTimer.current)
    node.scrollIntoView?.({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'center',
    })
    programmaticScrollTimer.current = setTimeout(
      () => {
        programmaticScrollRef.current = false
      },
      reduceMotion ? 50 : 800,
    )
  }, [activeLineId])

  useEffect(() => {
    const node = dockRef.current
    if (!node) return
    const update = () => setDockHeight(node.offsetHeight)
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => window.removeEventListener('resize', update)
    }
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [track])

  useEffect(() => {
    const end = segmentEndRef.current
    if (end === null) return
    if (!segmentArmedRef.current) {
      const start = segmentStartRef.current ?? 0
      if (
        playback.currentTimeMs >= start - 250 &&
        playback.currentTimeMs <= end
      ) {
        segmentArmedRef.current = true
      } else {
        return
      }
    }
    if (playback.currentTimeMs >= end) {
      segmentEndRef.current = null
      segmentStartRef.current = null
      segmentArmedRef.current = false
      playback.stop()
    }
  }, [playback])

  useEffect(
    () => () => {
      recordingSessionRef.current += 1
      takeRequestRef.current += 1
    },
    [],
  )

  function reload(): void {
    setStatus('loading')
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  function reloadData(): void {
    setReloadKey((key) => key + 1)
  }

  function resetImportDraft(): void {
    setPendingAudio(null)
    setPendingLrc(null)
  }

  function stopTakePlayback(): void {
    takeRequestRef.current += 1
    layered.stop()
    setActiveTake(null)
  }

  async function saveLyrics(lyricsText: string): Promise<void> {
    if (!songId || !view) return
    stopAllPlayback()
    await services.updateSongLyrics({ songId, lyricsText })
    setLyricsOpen(false)
    reloadData()
  }

  function stopAllPlayback(): void {
    recordingSessionRef.current += 1
    segmentRequestRef.current += 1
    segmentEndRef.current = null
    segmentStartRef.current = null
    segmentArmedRef.current = false
    recordingContextRef.current = null
    takeSyncRef.current = null
    setRecordingReady(false)
    setRecordingLabel(null)
    pronunciation.stop()
    playback.stop()
    stopTakePlayback()
  }

  function currentPlayheadMs(): number {
    const durationMs = playback.durationMs ?? 0
    const raw = Math.max(0, takeTimelineMs)
    return durationMs > 0 ? Math.min(raw, Math.max(0, durationMs - 1_000)) : raw
  }

  function lineRecordingFor(lineId: string): Recording | undefined {
    return view?.recordings.find(
      (recording) =>
        recording.kind === 'user' &&
        recording.scope.kind === 'line' &&
        recording.scope.lineId === lineId,
    )
  }

  async function chooseAudio(): Promise<void> {
    setActionError(null)
    setSaveNotice(null)
    try {
      const picked = await services.filePicker.pickAudio()
      if (picked) setPendingAudio(picked)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    }
  }

  async function chooseLrc(): Promise<void> {
    setActionError(null)
    setSaveNotice(null)
    try {
      const picked = await services.filePicker.pickLrc()
      if (picked) setPendingLrc(picked)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    }
  }

  async function saveReference(): Promise<void> {
    if (!songId || busy) return
    const audio =
      pendingAudio ??
      (track
        ? {
            fileName: track.fileName,
            mimeType: track.mimeType,
            sizeBytes: track.sizeBytes,
            bytes: track.bytes,
          }
        : null)
    if (!audio || (!pendingAudio && !pendingLrc)) return

    setImporting(true)
    setActionError(null)
    setSaveNotice(null)
    stopAllPlayback()

    try {
      const result = await services.importReferenceTrack({
        songId,
        audio,
        ...(pendingLrc
          ? { lrcText: pendingLrc.text }
          : track?.lrcText
            ? { lrcText: track.lrcText }
            : {}),
      })
      setCachedReferenceTrack(songId, result.track)
      setView((current) => {
        const next = current ? { ...current, hasReferenceTrack: true } : current
        if (next) setCachedStudyView(songId, next)
        return next
      })
      setTrack(result.track)
      setImportOpen(false)
      resetImportDraft()
      if (result.lyricsImported) {
        setSaveNotice(
          `已从 LRC 生成 ${result.track.lineTimings.length} 句歌词并建立时间轴。`,
        )
        reloadData()
      } else {
        setSaveNotice('参考音已保存在这台设备。已有跟唱录音会保留，请留意是否仍与新的原声对齐。')
      }
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setImporting(false)
    }
  }

  async function confirmRemove(): Promise<void> {
    if (!songId || busy) return
    setRemoving(true)
    setActionError(null)
    setSaveNotice(null)
    stopAllPlayback()

    try {
      await services.deleteReferenceTrack(songId)
      setCachedReferenceTrack(songId, null)
      setView((current) => {
        const next = current ? { ...current, hasReferenceTrack: false } : current
        if (next) setCachedStudyView(songId, next)
        return next
      })
      setTrack(null)
      setRemoveOpen(false)
      setImportOpen(false)
      resetImportDraft()
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setRemoving(false)
    }
  }

  async function beginRecording(
    kind: 'full' | 'line',
    anchorMs: number,
    previousId: string | undefined,
    label: string,
    lineId?: string,
  ): Promise<void> {
    if (!track || !songId || busy || recordingContextRef.current || finishingRef.current) return

    stopAllPlayback()
    const session = ++recordingSessionRef.current
    setActionError(null)
    setSaveNotice(null)
    setRecordingLabel(label)
    setRecordingReady(false)
    takeSyncRef.current = null
    recordingContextRef.current =
      kind === 'full'
        ? { kind: 'full', previousId }
        : { kind: 'line', lineId: lineId ?? '', previousId }

    const target: RecorderTarget =
      kind === 'full' ? REFERENCE_FULL_RECORDING_TARGET : lineRecordingTarget(lineId ?? '')
    const started = await recorder.start(target, {
      maxDurationMs: kind === 'full' ? FULL_TAKE_MAX_DURATION_MS : LINE_TAKE_MAX_DURATION_MS,
    })
    if (!started) {
      recordingContextRef.current = null
      setRecordingLabel(null)
      return
    }
    if (session !== recordingSessionRef.current) {
      recorder.cancel()
      return
    }

    const recorderStartedAt = performance.now()
    const preRollStart = Math.max(0, anchorMs - TAKE_PRE_ROLL_MS)
    const audioOk = await playback.playAt(preRollStart)
    const audioStartedAt = performance.now()
    if (session !== recordingSessionRef.current) return
    if (!audioOk) {
      recorder.cancel()
      recordingContextRef.current = null
      setRecordingLabel(null)
      return
    }

    const leadInMs = anchorMs - preRollStart
    const audioElapsedMs = Math.max(0, playback.getCurrentTimeMs() - preRollStart)
    const audioStartGapMs = Math.max(0, audioStartedAt - recorderStartedAt - audioElapsedMs)
    takeSyncRef.current = {
      startMs: anchorMs,
      vocalSkipMs: audioStartGapMs + leadInMs,
      referenceTrackUpdatedAt: track.updatedAt,
    }
    manualScrollRef.current = false
    segmentEndRef.current = null
    setRecordingReady(true)
  }

  async function finishRecording(_target: RecorderTarget, clip: RecordedClip): Promise<void> {
    if (finishingRef.current || !songId) return
    finishingRef.current = true
    recordingSessionRef.current += 1
    const context = recordingContextRef.current
    const sync = takeSyncRef.current
    recordingContextRef.current = null
    takeSyncRef.current = null
    setRecordingReady(false)
    setRecordingLabel(null)

    if (!context || !sync) {
      setActionError('这次录音没有与原声对齐，请重新录制。')
      finishingRef.current = false
      return
    }
    if (clip.durationMs - sync.vocalSkipMs < 500) {
      setActionError('跟唱录音太短，请完整录下一句或一段后再停止。')
      finishingRef.current = false
      return
    }

    setSavingTake(true)
    setActionError(null)
    try {
      const referenceSync: ReferenceSync = {
        ...sync,
        vocalSkipMs: Math.min(sync.vocalSkipMs, Math.max(0, clip.durationMs - 1)),
      }
      if (context.kind === 'full') {
        await services.saveReferenceFullRecording({
          songId,
          clip,
          referenceSync,
          previousId: context.previousId,
        })
        setSaveNotice('整段跟唱已保存。')
      } else {
        await services.saveLineRecording({
          songId,
          lineId: context.lineId,
          clip,
          referenceSync,
          previousId: context.previousId,
        })
        setSaveNotice('这一句的跟唱已保存，并同步到逐句跟读页。')
      }
      reloadData()
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setSavingTake(false)
      finishingRef.current = false
    }
  }

  async function stopRecording(): Promise<void> {
    if (recorder.status !== 'recording') return
    const result = await recorder.stop()
    playback.stop()
    if (result) await finishRecording(result.target, result.clip)
  }

  function requestFullRecording(): void {
    if (!track || busy) return
    const anchorMs = currentPlayheadMs()
    if (fullTake) {
      setPendingRecord({ kind: 'full', anchorMs })
      return
    }
    void beginRecording('full', anchorMs, undefined, '整段跟唱')
  }

  function requestLineRecording(
    lineId: string,
    lineNumber: number,
    timing: LineTiming,
  ): void {
    if (!track || busy) return
    const existing = lineRecordingFor(lineId)
    const label = `第 ${lineNumber} 句跟唱`
    if (existing) {
      setPendingRecord({
        kind: 'line',
        lineId,
        anchorMs: timing.startMs,
        previousId: existing.id,
        label,
      })
      return
    }
    void beginRecording('line', timing.startMs, undefined, label, lineId)
  }

  function confirmPendingRecord(): void {
    const pending = pendingRecord
    setPendingRecord(null)
    if (!pending) return
    if (pending.kind === 'full') {
      void beginRecording('full', pending.anchorMs, fullTake?.id, '整段跟唱')
    } else {
      void beginRecording(
        'line',
        pending.anchorMs,
        pending.previousId,
        pending.label,
        pending.lineId,
      )
    }
  }

  async function togglePlayback(): Promise<void> {
    if (busy) return
    pronunciation.stop()
    stopTakePlayback()
    segmentRequestRef.current += 1
    segmentEndRef.current = null
    segmentStartRef.current = null
    segmentArmedRef.current = false
    manualScrollRef.current = false
    await playback.toggle()
  }

  function seekTo(timeMs: number): void {
    if (busy) return
    pronunciation.stop()
    stopTakePlayback()
    segmentRequestRef.current += 1
    segmentEndRef.current = null
    segmentStartRef.current = null
    segmentArmedRef.current = false
    manualScrollRef.current = false
    playback.seek(timeMs)
  }

  function seekToLine(timing: LineTiming): void {
    if (busy) return
    pronunciation.stop()
    stopTakePlayback()
    segmentRequestRef.current += 1
    segmentEndRef.current = null
    segmentStartRef.current = null
    segmentArmedRef.current = false
    manualScrollRef.current = false
    playback.seek(timing.startMs)
  }

  async function playOriginalSegment(timing: LineTiming): Promise<void> {
    if (!track || busy) return
    pronunciation.stop()
    stopTakePlayback()
    const requestId = ++segmentRequestRef.current
    segmentEndRef.current = null
    segmentStartRef.current = timing.startMs
    segmentArmedRef.current = false
    const fallbackEnd = timing.startMs + 8_000
    const knownEnd =
      playback.durationMs && playback.durationMs > timing.startMs
        ? Math.min(playback.durationMs, fallbackEnd)
        : fallbackEnd
    const endMs = Math.max(timing.startMs + 200, timing.endMs ?? knownEnd)
    manualScrollRef.current = false
    const ok = await playback.playAt(timing.startMs)
    if (ok && requestId === segmentRequestRef.current) {
      const current = playback.getCurrentTimeMs()
      segmentArmedRef.current = current >= timing.startMs - 250 && current <= endMs
      segmentEndRef.current = endMs
    }
  }

  async function startTakePlayback(
    recording: Recording,
    fallbackStartMs: number,
    label: string,
  ): Promise<void> {
    if (!track || busy) return
    pronunciation.stop()
    playback.stop()
    segmentRequestRef.current += 1
    segmentEndRef.current = null
    segmentStartRef.current = null
    segmentArmedRef.current = false
    manualScrollRef.current = false
    const startMs = recording.referenceSync?.startMs ?? fallbackStartMs
    const skipMs = Math.max(
      0,
      Math.min(recording.referenceSync?.vocalSkipMs ?? 0, Math.max(0, recording.durationMs - 1)),
    )
    const key = `take:${recording.id}`
    takeRequestRef.current += 1
    const requestId = takeRequestRef.current
    setActiveTake({ key, label, recording, startMs })
    const ok = await layered.play(key, {
      vocal: { clip: recordingClip(recording), startAtMs: skipMs },
      backing: { clip: trackClip(track), startAtMs: startMs },
    })
    if (requestId !== takeRequestRef.current) return
    if (!ok) setActiveTake(null)
  }

  function playFullTake(): void {
    if (!fullTake) return
    if (activeTake?.recording.id === fullTake.id) {
      manualScrollRef.current = false
      void layered.toggle()
      return
    }
    void startTakePlayback(fullTake, fullTake.referenceSync?.startMs ?? 0, '整段跟唱')
  }

  function playLineTake(line: StudyView['lines'][number], timing: LineTiming): void {
    const recording = lineRecordingFor(line.line.id)
    if (!recording) return
    if (activeTake?.recording.id === recording.id) {
      manualScrollRef.current = false
      void layered.toggle()
      return
    }
    void startTakePlayback(
      recording,
      timing.startMs,
      `第 ${line.line.index + 1} 句跟唱`,
    )
  }

  async function toggleTake(): Promise<void> {
    manualScrollRef.current = false
    await layered.toggle()
  }

  function closeTake(): void {
    stopTakePlayback()
  }

  async function playStandardLine(line: StudyView['lines'][number]): Promise<void> {
    if (busy) return
    const key = `std:line:${line.line.id}`
    if (standardPlayback.activeKey === key || pronunciation.loadingKey === key) {
      pronunciation.stop()
      return
    }
    stopAllPlayback()
    const syllables = line.annotation.chars.flatMap((char) =>
      char.syllables.map((syllable) => syllable.syllable),
    )
    await pronunciation.playLine(line.line.id, line.line.text, syllables)
  }

  async function playStandardCharacter(
    line: StudyView['lines'][number],
    charIndex: number,
    char: AnnotatedChar,
  ): Promise<void> {
    if (busy || !char.reading) return
    const key = `std:char:${line.line.id}:${charIndex}`
    if (standardPlayback.activeKey === key || pronunciation.loadingKey === key) {
      pronunciation.stop()
      return
    }
    stopAllPlayback()
    await pronunciation.playCharacter(
      line.line.id,
      charIndex,
      char.char,
      char.reading,
    )
  }

  async function confirmClearRecordings(): Promise<void> {
    if (!songId || !view || clearing || !view.recordings.length) return

    setClearing(true)
    setActionError(null)
    setClearNotice(null)
    stopAllPlayback()
    try {
      await services.clearSongRecordings(songId)
      setClearOpen(false)
      setClearNotice('已清除本歌全部录音。歌曲、歌词、原声与 LRC 都保留。')
      reloadData()
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setClearing(false)
    }
  }

  async function confirmDeleteFull(): Promise<void> {
    if (!fullTake) return
    setDeletingFull(true)
    setActionError(null)
    if (activeTake?.recording.id === fullTake.id) stopTakePlayback()
    try {
      await services.deleteRecording(fullTake.id)
      setDeleteFullOpen(false)
      setSaveNotice('整段跟唱已删除，逐句录音不受影响。')
      reloadData()
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setDeletingFull(false)
    }
  }

  function requestBack(): void {
    if (recorder.status !== 'idle' || savingTake) {
      setLeaveOpen(true)
      return
    }
    navigate('/')
  }

  function confirmLeave(): void {
    recordingSessionRef.current += 1
    recorder.cancel()
    playback.stop()
    layered.stop()
    setLeaveOpen(false)
    navigate('/')
  }

  const originalDurationMs = playback.durationMs ?? 0
  const seekStyle: SeekStyle = {
    '--seek':
      originalDurationMs > 0
        ? `${Math.min(100, (playback.currentTimeMs / originalDurationMs) * 100)}%`
        : '0%',
  }
  const activeSummary: ActiveTakeSummary | null = activeTake
    ? { label: activeTake.label, recording: activeTake.recording }
    : null
  const takeDurationMs =
    layered.durationMs ||
    (activeTake ? recordingDurationMs(activeTake.recording) : 0)

  function header(backOnly = false) {
    return (
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.topRow}>
            <button
              type="button"
              className={styles.back}
              onClick={() => {
                if (backOnly) navigate('/')
                else requestBack()
              }}
            >
              <Icon name="back" size={18} />
              歌曲库
            </button>
            <div className={styles.titleBlock}>
              <h1 className={styles.title}>
                {view?.song.title ?? navigationState?.songTitle ?? (
                  status === 'loading' ? (
                    <span className={styles.titleSkeleton} aria-label="正在加载歌曲" />
                  ) : (
                    '原曲跟唱'
                  )
                )}
              </h1>
            </div>
            {!backOnly && songId ? (
              <div className={styles.menuSlot}>
                <WorkspaceMenu
                  recordingCount={view?.recordings.length ?? navigationState?.recordingCount ?? 0}
                  clearDisabled={!view || busy}
                  editDisabled={!view || busy}
                  onEditLyrics={() => setLyricsOpen(true)}
                  onOpenSettings={() => setSettingsOpen(true)}
                  onClearRecordings={() => {
                    setClearNotice(null)
                    setClearOpen(true)
                  }}
                />
              </div>
            ) : null}
          </div>

          {!backOnly && songId ? (
            <div className={styles.modeRow}>
              <PracticeModeSwitch
                songId={songId}
                songTitle={view?.song.title ?? navigationState?.songTitle ?? ''}
                recordedLineCount={
                  view?.recordedLineCount ?? navigationState?.recordedLineCount ?? 0
                }
                totalLineCount={view?.totalLineCount ?? navigationState?.totalLineCount ?? 0}
                recordingCount={
                  view?.recordings.length ?? navigationState?.recordingCount ?? 0
                }
                disabled={
                  recorder.status !== 'idle' || savingTake || importing || clearing
                }
              />
            </div>
          ) : null}

        </div>
      </header>
    )
  }

  if (!songId) {
    return (
      <div className={styles.page}>
        {header(true)}
        <main className={styles.main}>
          <ErrorBanner message="缺少歌曲 ID，无法打开原曲跟唱。" />
        </main>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div className={styles.page}>
        {header()}
        <main className={styles.main}>
          <div className={styles.loading}>
            <span />
            <span />
            <span />
          </div>
        </main>
      </div>
    )
  }

  if (status === 'error' || !view) {
    return (
      <div className={styles.page}>
        {header()}
        <main className={styles.main}>
          <ErrorBanner message={loadError ?? '歌曲加载失败。'} onRetry={reload} />
        </main>
      </div>
    )
  }

  const showImportPanel = !track || importOpen
  const canSaveImport = Boolean(pendingAudio || (track && pendingLrc))

  const pageStyle = {
    ...(track && dockHeight > 0 ? { '--dock-height': `${dockHeight}px` } : {}),
  } as CSSProperties

  return (
    <div className={styles.page} style={pageStyle}>
      {header()}

      <main className={styles.main}>
        <div className={styles.notices}>
          {recorder.error ? (
            <ErrorBanner message={recorder.error} onDismiss={recorder.clearError} />
          ) : null}
          {playback.error ? (
            <ErrorBanner message={playback.error} onDismiss={playback.clearError} />
          ) : null}
          {layered.error ? (
            <ErrorBanner message={layered.error} onDismiss={layered.clearError} />
          ) : null}
          {pronunciation.error ? (
            <ErrorBanner message={pronunciation.error} onDismiss={pronunciation.clearError} />
          ) : null}
          {pronunciation.notice ? (
            <ErrorBanner message={pronunciation.notice} onDismiss={pronunciation.clearNotice} />
          ) : null}
          {actionError ? (
            <ErrorBanner message={actionError} onDismiss={() => setActionError(null)} />
          ) : null}
          {saveNotice ? (
            <p className={styles.successNotice} role="status">
              {saveNotice}
            </p>
          ) : null}
          {clearNotice ? (
            <p className={styles.successNotice} role="status">
              {clearNotice}
            </p>
          ) : null}
        </div>

        {showImportPanel ? (
          <section className={styles.importPanel} aria-labelledby="import-heading">
            <div className={styles.importHead}>
              <div>
                <h2 id="import-heading" className={styles.importTitle}>
                  {track ? '替换或更新参考音' : '从本机选择音频'}
                </h2>
                <p className={styles.importIntro}>
                  {track
                    ? '可只换音频、只换 LRC，或两者都换；没有重新选择的项目会保留。'
                    : '选择你合法拥有的原曲或伴奏；可再选一个 LRC 文件生成逐句时间轴。歌曲还没有歌词时，LRC 文本会直接作为歌词。'}
                </p>
              </div>
              {importOpen && track ? (
                <button
                  type="button"
                  className={styles.quietButton}
                  onClick={() => {
                    resetImportDraft()
                    setImportOpen(false)
                  }}
                >
                  取消
                </button>
              ) : null}
            </div>

            <div className={styles.fileSlots}>
              <button
                type="button"
                className={[styles.fileSlot, pendingAudio ? styles.fileSlotChosen : '']
                  .filter(Boolean)
                  .join(' ')}
                aria-label="选择音频文件"
                onClick={() => {
                  void chooseAudio()
                }}
              >
                <span className={styles.slotIcon} aria-hidden="true">
                  <Icon name="music" size={20} />
                </span>
                <span className={styles.slotCopy}>
                  <span className={styles.slotLabel}>
                    音频文件（{track ? '可选，保留当前' : '必需'}）
                  </span>
                  <span className={styles.slotValue}>
                    {pendingAudio
                      ? pendingAudio.fileName
                      : track
                        ? `当前：${track.fileName}`
                        : 'MP3、M4A、OGG、WAV 等'}
                  </span>
                </span>
              </button>

              <button
                type="button"
                className={[styles.fileSlot, pendingLrc ? styles.fileSlotChosen : '']
                  .filter(Boolean)
                  .join(' ')}
                aria-label="选择 LRC 文件"
                onClick={() => {
                  void chooseLrc()
                }}
              >
                <span className={styles.lrcGlyph} aria-hidden="true">
                  LRC
                </span>
                <span className={styles.slotCopy}>
                  <span className={styles.slotLabel}>LRC 时间轴（可选）</span>
                  <span className={styles.slotValue}>
                    {pendingLrc
                      ? pendingLrc.fileName
                      : track?.lrcText
                        ? `当前已导入 · ${track.lineTimings.length} 句可高亮`
                        : '不导入也能播放，只是不做逐句高亮'}
                  </span>
                </span>
              </button>
            </div>

            <div className={styles.importFooter}>
              <p className={styles.privacy}>
                只导入你有权使用的本地文件。音频与 LRC 仅保存在这台设备，不会上传；应用不提供下载或在线播放来源。
              </p>
              <button
                type="button"
                className={styles.primaryButton}
                disabled={!canSaveImport || importing || busy}
                onClick={() => {
                  void saveReference()
                }}
              >
                {importing ? '正在保存…' : track ? '保存更改' : '保存参考音'}
              </button>
            </div>
          </section>
        ) : null}

        {track ? (
          <div className={styles.hints}>
            {!track.lrcText ? (
              <p className={styles.hint}>
                未导入 LRC，不做逐句高亮，也不能逐句跟唱。你仍可播放原曲、录制整段跟唱；导入 LRC
                后可为每句录音和回放。
              </p>
            ) : null}
            {track.lrcText && track.unmatchedLrcCount > 0 ? (
              <p className={styles.warning}>
                有 {track.unmatchedLrcCount} 行 LRC 未能与歌词对应。原歌词保持不变，未对应的部分不会高亮。
              </p>
            ) : null}
            {hasStaleSync ? (
              <p className={styles.warning}>
                原声或时间轴已经更换，已有跟唱录音可能不同步；可以继续回放或重录。
              </p>
            ) : null}
            {track.lrcText && track.lineTimings.length > 0 ? (
              <p className={styles.hint}>
                点汉字听标准读音，点右侧时间跳到该句。每句可试听原声、跟唱或重录。逐句录音会同步替换逐句跟读页的同一句录音。
              </p>
            ) : null}
          </div>
        ) : null}

        <section
          className={styles.lyrics}
          aria-label="歌词与时间轴"
          onWheel={markManualScroll}
          onTouchMove={markManualScroll}
        >
          {view.lines.map((line) => {
            const timing = track?.lineTimings.find((entry) => entry.lineId === line.line.id)
            const lineRecording = lineRecordingFor(line.line.id)
            const isActive = activeLineId === line.line.id
            const lineNumber = line.line.index + 1
            const isRecordingLine =
              recorder.activeTarget === lineRecordingTarget(line.line.id)
            const standardKey = `std:line:${line.line.id}`
            const charPrefix = `std:char:${line.line.id}:`
            const activeCharKey = standardPlayback.activeKey?.startsWith(charPrefix)
              ? standardPlayback.activeKey
              : null
            const loadingCharKey = pronunciation.loadingKey?.startsWith(charPrefix)
              ? pronunciation.loadingKey
              : null
            const isStandardLineActive = standardPlayback.activeKey === standardKey
            const isStandardLineLoading = pronunciation.loadingKey === standardKey
            const isStandardActive = isStandardLineActive || activeCharKey !== null
            const rowClass = [
              styles.line,
              timing ? styles.lineTimed : '',
              isActive ? styles.lineActive : '',
              isRecordingLine ? styles.lineRecording : '',
              isStandardActive ? styles.lineStandardActive : '',
            ]
              .filter(Boolean)
              .join(' ')

            return (
              <article
                key={line.line.id}
                className={rowClass}
                ref={(node) => {
                  if (node) lineRefs.current.set(line.line.id, node)
                  else lineRefs.current.delete(line.line.id)
                }}
              >
                <div className={styles.lineSeekStatic}>
                  <span className={styles.lineIndex} aria-hidden="true">
                    {String(lineNumber).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    className={[
                      styles.lineStandardButton,
                      isStandardLineActive ? styles.lineStandardButtonActive : '',
                      isStandardLineLoading ? styles.lineStandardLoading : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-label={
                      isStandardLineActive
                        ? `暂停第 ${lineNumber} 句标准读音`
                        : `播放第 ${lineNumber} 句标准读音`
                    }
                    aria-pressed={isStandardLineActive}
                    aria-busy={isStandardLineLoading}
                    title="播放这句的标准粤语读音"
                    disabled={busy || isStandardLineLoading}
                    onClick={() => {
                      void playStandardLine(line)
                    }}
                  >
                    <Icon
                      name={isStandardLineActive ? 'pause' : 'speaker'}
                      size={18}
                    />
                  </button>
                  <span className={styles.lineText}>
                    <JyutpingText
                      line={line.annotation}
                      groupLabel={`第 ${lineNumber} 句歌词逐字发音`}
                      onPlayChar={(charIndex, char) => {
                        void playStandardCharacter(line, charIndex, char)
                      }}
                      activeCharIndex={
                        activeCharKey ? Number(activeCharKey.slice(charPrefix.length)) : null
                      }
                      loadingCharIndex={
                        loadingCharKey
                          ? Number(loadingCharKey.slice(charPrefix.length))
                          : null
                      }
                      disabled={busy}
                    />
                  </span>
                  {timing ? (
                    <button
                      type="button"
                      className={styles.lineTimeButton}
                      aria-label={`跳到 ${formatDuration(timing.startMs)}：${line.line.text}`}
                      aria-current={isActive ? 'true' : undefined}
                      disabled={busy}
                      onClick={() => seekToLine(timing)}
                    >
                      {formatDuration(timing.startMs)}
                    </button>
                  ) : null}
                </div>

                {timing ? (
                  <div className={styles.lineActions}>
                      <button
                        type="button"
                        className={styles.lineAction}
                        aria-label={`试听第 ${lineNumber} 句原声`}
                        title="试听这句原声"
                        disabled={busy}
                        onClick={() => {
                          void playOriginalSegment(timing)
                        }}
                      >
                        <Icon name="music" size={16} />
                        原声
                      </button>

                      {lineRecording ? (
                        <button
                          type="button"
                          className={styles.lineAction}
                          aria-label={`跟唱第 ${lineNumber} 句`}
                          title="播放这句的录音与原声"
                          disabled={busy}
                          onClick={() => playLineTake(line, timing)}
                        >
                          <Icon name="play" size={16} />
                          跟唱
                        </button>
                      ) : null}

                      <button
                        type="button"
                        className={[styles.lineAction, styles.lineRecordAction]
                          .filter(Boolean)
                          .join(' ')}
                        aria-label={`${lineRecording ? '重录' : '录制'}第 ${lineNumber} 句`}
                        title={lineRecording ? '重录这句' : '录制这句'}
                        disabled={busy}
                        onClick={() => requestLineRecording(line.line.id, lineNumber, timing)}
                      >
                        <Icon name="mic" size={16} />
                        {lineRecording ? '重录' : '录音'}
                      </button>

                      {lineRecording ? (
                        <span className={styles.lineTakeDuration}>
                          {formatDuration(recordingDurationMs(lineRecording))}
                        </span>
                      ) : null}
                      {isRecordingLine ? <span className={styles.liveBadge}>录音中</span> : null}
                  </div>
                ) : null}
              </article>
            )
          })}
        </section>

        <ToneLegend />

        <footer className={styles.about}>
          <h2 className={styles.aboutTitle}>关于原曲、录音与版权</h2>
          <p>参考音频、LRC 和你的跟唱录音都只保存在这台设备的浏览器里，不会上传。</p>
          <p>跟唱录音建议戴耳机；外放时麦克风会把原声一起收进去，这是设备回声，不是应用混音。</p>
          <p>请仅导入你拥有使用授权的内容。CantoneSing 不分发歌曲、歌词或音频，也不提供流媒体、DRM 或下载来源。</p>
        </footer>
      </main>

      {track ? (
        <div ref={dockRef} className={styles.dock}>
          <div className={styles.dockInner}>
            <div className={styles.player} role="group" aria-label="原曲播放控制">
              <div className={styles.playerMain}>
                <span
                  className={[styles.disc, playback.isPlaying ? styles.discPlaying : '']
                    .filter(Boolean)
                    .join(' ')}
                  aria-hidden="true"
                >
                  <Icon name="disc" size={24} />
                </span>

                <button
                  type="button"
                  className={styles.playButton}
                  aria-label={playback.isPlaying ? '暂停原曲' : '播放原曲'}
                  disabled={busy}
                  onClick={() => {
                    void togglePlayback()
                  }}
                >
                  <Icon name={playback.isPlaying ? 'pause' : 'play'} size={22} />
                </button>

                <button
                  type="button"
                  className={styles.detailsToggle}
                  aria-label="原曲详情"
                  aria-expanded={trackDetailsOpen}
                  aria-controls="reference-info reference-actions"
                  onClick={() => setTrackDetailsOpen((open) => !open)}
                >
                  原曲
                  <Icon name="chevron" size={16} />
                </button>

                <div id="reference-info" className={styles.trackInfo}>
                  <p className={styles.fileName} title={track.fileName}>
                    {track.fileName}
                  </p>
                  <p className={styles.trackMeta}>
                    {track.lrcText
                      ? `LRC ${track.lineTimings.length} / ${view?.lines.length ?? 0} 句可高亮`
                      : '仅音频，未导入 LRC'}
                  </p>
                </div>

                <p className={styles.time} aria-live="off">
                  {formatDuration(playback.currentTimeMs)}
                  <span aria-hidden="true"> / </span>
                  <span className="sr-only">总时长 </span>
                  {playback.durationMs ? formatDuration(playback.durationMs) : '--:--'}
                </p>

                <div id="reference-actions" className={styles.playerActions}>
                  <button
                    type="button"
                    className={styles.quietButton}
                    aria-label="替换音频"
                    disabled={busy}
                    onClick={() => {
                      setActionError(null)
                      setSaveNotice(null)
                      resetImportDraft()
                      setTrackDetailsOpen(false)
                      setImportOpen(true)
                    }}
                  >
                    替换
                  </button>
                  <button
                    type="button"
                    className={styles.quietButton}
                    aria-label="移除参考音"
                    disabled={busy}
                    onClick={() => {
                      setTrackDetailsOpen(false)
                      setRemoveOpen(true)
                    }}
                  >
                    移除
                  </button>
                </div>
              </div>

              <input
                className={styles.seek}
                style={seekStyle}
                type="range"
                min={0}
                max={originalDurationMs > 0 ? originalDurationMs : 1}
                step={100}
                value={Math.min(playback.currentTimeMs, originalDurationMs > 0 ? originalDurationMs : 1)}
                disabled={originalDurationMs <= 0 || busy}
                aria-label="原曲播放进度"
                aria-valuetext={`${formatDuration(playback.currentTimeMs)}${
                  playback.durationMs ? `，共 ${formatDuration(playback.durationMs)}` : ''
                }`}
                onChange={(event) => seekTo(Number(event.target.value))}
              />
            </div>

            <div className={styles.dockControls}>
              <ReferenceTakeBar
                fullTake={fullTake}
                activeTake={activeSummary}
                recorderStatus={recorder.status}
                recordingLabel={recordingLabel}
                recordingReady={recordingReady}
                elapsedMs={recorder.elapsedMs}
                level={recorder.level}
                isSaving={savingTake}
                busy={busy}
                state={layered.state}
                currentTimeMs={layered.currentTimeMs}
                durationMs={takeDurationMs}
                backingEnabled={layered.backingEnabled}
                backingVolume={layered.backingVolume}
                onRecordFull={requestFullRecording}
                onPlayFull={playFullTake}
                onStop={() => {
                  void stopRecording()
                }}
                onToggle={() => {
                  void toggleTake()
                }}
                onSeek={(timeMs) => {
                  manualScrollRef.current = false
                  layered.seek(timeMs)
                }}
                onMute={() => layered.setBackingEnabled(!layered.backingEnabled)}
                onVolume={(volume) => layered.setBackingVolume(volume)}
                onClose={closeTake}
                onReRecordFull={requestFullRecording}
                onDeleteFull={() => setDeleteFullOpen(true)}
              />
            </div>
          </div>
        </div>
      ) : null}

      {lyricsOpen && view ? (
        <LyricsDialog
          initialLyrics={view.song.lyricsText}
          hasRecordings={view.recordings.length > 0}
          onClose={() => setLyricsOpen(false)}
          onSubmit={saveLyrics}
        />
      ) : null}

      {settingsOpen ? (
        <PronunciationSettingsDialog open onClose={() => setSettingsOpen(false)} />
      ) : null}

      <ConfirmDialog
        open={clearOpen}
        title="清除本歌全部录音？"
        description={`将永久删除本歌的 ${view.recordings.length} 条录音及其分析，包括逐句录音、整段跟唱和旧版整段录音。歌曲、歌词、原声与 LRC 会保留，此操作不可恢复。`}
        confirmLabel="清除全部录音"
        danger
        busy={clearing}
        onCancel={() => setClearOpen(false)}
        onConfirm={() => {
          void confirmClearRecordings()
        }}
      />

      <ConfirmDialog
        open={pendingRecord !== null}
        title={
          pendingRecord?.kind === 'full' ? '重新录制整段跟唱？' : '重新录制这一句？'
        }
        description={
          pendingRecord?.kind === 'full'
            ? '开始后会用新的整段跟唱替换当前录音。'
            : '这一句原有的录音会被替换，逐句跟读页同一句也会更新。'
        }
        confirmLabel="开始重录"
        onCancel={() => setPendingRecord(null)}
        onConfirm={confirmPendingRecord}
      />

      <ConfirmDialog
        open={deleteFullOpen}
        title="删除整段跟唱？"
        description="整段跟唱会从本机删除；逐句录音和逐句跟读页数据不受影响。"
        confirmLabel="删除跟唱"
        danger
        busy={deletingFull}
        onCancel={() => setDeleteFullOpen(false)}
        onConfirm={() => {
          void confirmDeleteFull()
        }}
      />

      <ConfirmDialog
        open={leaveOpen}
        title="离开原曲跟唱？"
        description={
          savingTake
            ? '录音正在保存。离开后已保存的部分仍会保留。'
            : '正在录音，离开会丢弃这段未保存的录音。'
        }
        confirmLabel="放弃并离开"
        danger
        onCancel={() => setLeaveOpen(false)}
        onConfirm={confirmLeave}
      />

      <ConfirmDialog
        open={removeOpen}
        title="移除参考音？"
        description="这首歌的音频与 LRC 时间轴会从本机删除。逐句录音和整段跟唱会保留，但没有原声后不能做双轨回放。"
        confirmLabel="移除参考音"
        danger
        busy={removing}
        onCancel={() => setRemoveOpen(false)}
        onConfirm={() => {
          void confirmRemove()
        }}
      />
    </div>
  )
}
