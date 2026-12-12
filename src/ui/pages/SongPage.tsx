import type { StudyView } from '@application'
import type { AnnotatedChar, RecordedClip, Recording } from '@domain'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FullRecordingSection } from '../components/audio/FullRecordingSection'
import { ToneLegend } from '../components/lyrics/ToneLegend'
import { LyricLineCard } from '../components/lyrics/LyricLineCard'
import { PronunciationSettingsDialog } from '../components/settings/PronunciationSettingsDialog'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ErrorBanner } from '../components/ui/ErrorBanner'
import { Icon } from '../components/ui/Icon'
import { ProgressBar } from '../components/ui/ProgressBar'
import { actionErrorMessage } from '../lib/messages'
import { usePlayback } from '../hooks/usePlayback'
import { usePronunciation } from '../hooks/usePronunciation'
import {
  FULL_RECORDING_TARGET,
  lineRecordingTarget,
  useRecorder,
  type RecorderTarget,
} from '../hooks/useRecorder'
import { useServices } from '../providers/useServices'
import styles from './SongPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

type DeleteTarget =
  | { kind: 'line'; lineId: string; recordingId: string; label: string }
  | { kind: 'full'; recordingId: string; label: string }

const FULL_MAX_DURATION_MS = 10 * 60 * 1000
const LINE_MAX_DURATION_MS = 60_000

export function SongPage() {
  const services = useServices()
  const navigate = useNavigate()
  const { songId } = useParams<{ songId: string }>()

  const [view, setView] = useState<StudyView | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [actionError, setActionError] = useState<string | null>(null)
  const [micNoticeDismissed, setMicNoticeDismissed] = useState(false)
  const [savingTarget, setSavingTarget] = useState<RecorderTarget | null>(null)
  const [pendingRecordTarget, setPendingRecordTarget] = useState<RecorderTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const playback = usePlayback(services.playback)
  const pronunciation = usePronunciation(
    services.pronunciation,
    playback,
    () => services.speechSettings.load().pronunciationRate,
  )

  useEffect(() => {
    let cancelled = false
    if (!songId) return

    services
      .getStudyView(songId)
      .then((nextView) => {
        if (cancelled) return
        setView(nextView)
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
  }, [services, songId, reloadKey])

  useEffect(() => {
    if (!view) return
    document.title = `${view.song.title} · CantoneSing`
    return () => {
      document.title = 'CantoneSing'
    }
  }, [view])

  function reload() {
    setStatus('loading')
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  function recordingFor(lineId: string): Recording | undefined {
    return view?.recordings.find(
      (recording) =>
        recording.kind === 'user' &&
        recording.scope.kind === 'line' &&
        recording.scope.lineId === lineId,
    )
  }

  function fullRecordingFor(currentView: StudyView | null): Recording | undefined {
    return currentView?.recordings.find(
      (recording) => recording.kind === 'user' && recording.scope.kind === 'full',
    )
  }

  async function persistLineRecording(lineId: string, clip: RecordedClip): Promise<void> {
    const currentView = view
    if (!currentView) return

    setSavingTarget(lineRecordingTarget(lineId))
    setActionError(null)

    try {
      const existing = currentView.recordings.find(
        (recording) =>
          recording.kind === 'user' &&
          recording.scope.kind === 'line' &&
          recording.scope.lineId === lineId,
      )
      await services.saveLineRecording({
        songId: currentView.song.id,
        lineId,
        clip,
        previousId: existing?.id,
      })
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setSavingTarget(null)
    }
  }

  async function persistFullRecording(clip: RecordedClip): Promise<void> {
    const currentView = view
    if (!currentView) return

    setSavingTarget(FULL_RECORDING_TARGET)
    setActionError(null)

    try {
      const existing = fullRecordingFor(currentView)
      await services.saveFullRecording({
        songId: currentView.song.id,
        clip,
        previousId: existing?.id,
      })
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setSavingTarget(null)
    }
  }

  const recorder = useRecorder(services.recorder, {
    onAutoStop: (target, clip) => {
      if (target === FULL_RECORDING_TARGET) void persistFullRecording(clip)
      else if (target.startsWith('line:')) void persistLineRecording(target.slice(5), clip)
    },
  })

  const recorderBusy = recorder.status !== 'idle' || savingTarget !== null

  function startRecorder(target: RecorderTarget): void {
    void recorder.start(target, {
      maxDurationMs:
        target === FULL_RECORDING_TARGET ? FULL_MAX_DURATION_MS : LINE_MAX_DURATION_MS,
    })
  }

  function requestTarget(target: RecorderTarget): void {
    if (recorderBusy) return
    pronunciation.stop()

    if (target === FULL_RECORDING_TARGET) {
      if (fullRecordingFor(view)) {
        setPendingRecordTarget(target)
        return
      }
      startRecorder(target)
      return
    }

    const lineId = target.slice(5)
    if (recordingFor(lineId)) {
      setPendingRecordTarget(target)
      return
    }
    startRecorder(target)
  }

  function requestRecord(lineId: string): void {
    requestTarget(lineRecordingTarget(lineId))
  }

  function requestFullRecord(): void {
    requestTarget(FULL_RECORDING_TARGET)
  }

  function confirmReplaceRecording(): void {
    const target = pendingRecordTarget
    setPendingRecordTarget(null)
    if (target) startRecorder(target)
  }

  async function handleStopRecording(): Promise<void> {
    const result = await recorder.stop()
    if (!result) return

    if (result.target === FULL_RECORDING_TARGET) {
      await persistFullRecording(result.clip)
    } else {
      await persistLineRecording(result.target.slice(5), result.clip)
    }
  }

  function requestDeleteRecording(lineId: string): void {
    const recording = recordingFor(lineId)
    if (!recording) return

    const line = view?.song.lines.find((candidate) => candidate.id === lineId)
    setDeleteTarget({
      kind: 'line',
      lineId,
      recordingId: recording.id,
      label: `「${line?.text ?? ''}」`,
    })
  }

  function requestDeleteFull(): void {
    if (!view) return
    const recording = fullRecordingFor(view)
    if (!recording) return
    setDeleteTarget({ kind: 'full', recordingId: recording.id, label: '整段录音' })
  }

  async function confirmDeleteRecording(): Promise<void> {
    if (!deleteTarget) return

    setDeleting(true)
    setActionError(null)
    try {
      await services.deleteRecording(deleteTarget.recordingId)
      setDeleteTarget(null)
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  if (!songId) {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <button type="button" className={styles.back} onClick={() => navigate('/')}>
              <Icon name="back" size={18} />
              歌曲库
            </button>
          </div>
        </header>
        <main className={styles.main}>
          <ErrorBanner message="缺少歌曲 ID，无法打开这首歌。" />
        </main>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div className={styles.page}>
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <button type="button" className={styles.back} onClick={() => navigate('/')}>
              <Icon name="back" size={18} />
              歌曲库
            </button>
            <div className={styles.titleSkeleton} />
          </div>
        </header>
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
        <header className={styles.header}>
          <div className={styles.headerInner}>
            <button type="button" className={styles.back} onClick={() => navigate('/')}>
              <Icon name="back" size={18} />
              歌曲库
            </button>
          </div>
        </header>
        <main className={styles.main}>
          <ErrorBanner message={loadError ?? '歌曲加载失败。'} onRetry={reload} />
        </main>
      </div>
    )
  }

  const fullRecording = fullRecordingFor(view)
  const isFullActive = recorder.activeTarget === FULL_RECORDING_TARGET
  const isFullSaving = savingTarget === FULL_RECORDING_TARGET
  const fullDisabled =
    savingTarget !== null ||
    pronunciation.loadingKey !== null ||
    (recorder.status !== 'idle' && !isFullActive)

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <button type="button" className={styles.back} onClick={() => navigate('/')}>
            <Icon name="back" size={18} />
            歌曲库
          </button>

          <div className={styles.titleBlock}>
            <h1 className={styles.title}>{view.song.title}</h1>
            <p className={styles.progressText}>
              已录 {view.recordedLineCount} / {view.totalLineCount} 句
            </p>
          </div>

          <div className={styles.headerProgress}>
            <ProgressBar
              value={view.recordedLineCount}
              total={view.totalLineCount}
              label={`${view.song.title}：已录 ${view.recordedLineCount} / ${view.totalLineCount} 句`}
            />
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className="sr-only" aria-live="polite">
          {recorder.status === 'recording' && recorder.activeTarget
            ? recorder.activeTarget === FULL_RECORDING_TARGET
              ? '正在录制整段'
              : `正在为第 ${
                  (view.lines.find(
                    (line) => line.line.id === recorder.activeTarget?.slice(5),
                  )?.line.index ?? 0) + 1
                } 句录音`
            : savingTarget
              ? savingTarget === FULL_RECORDING_TARGET
                ? '正在保存整段录音'
                : '正在保存录音'
              : recorder.status === 'requesting'
                ? '正在请求麦克风权限'
                : ''}
        </div>

        <div className={styles.notices}>
          {recorder.error ? (
            <ErrorBanner message={recorder.error} onDismiss={recorder.clearError} />
          ) : null}
          {playback.error ? (
            <ErrorBanner message={playback.error} onDismiss={playback.clearError} />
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
        </div>

        {view.recordedLineCount === 0 && !fullRecording && !micNoticeDismissed ? (
          <aside className={styles.micNotice} aria-label="录音权限说明">
            <span className={styles.micNoticeIcon} aria-hidden="true">
              <Icon name="mic" size={18} />
            </span>
            <div className={styles.micNoticeCopy}>
              <strong>第一次录音前</strong>
              <p>浏览器会请求麦克风权限。录音只保存在本机，不会上传。</p>
            </div>
            <button
              type="button"
              className={styles.micNoticeDismiss}
              onClick={() => setMicNoticeDismissed(true)}
            >
              知道了
            </button>
          </aside>
        ) : null}

        <ToneLegend />

        <section className={styles.lines} aria-label="歌词与录音">
          {view.lines.map((line) => {
            const recording = recordingFor(line.line.id)
            const target = lineRecordingTarget(line.line.id)
            const isActiveRecorder = recorder.activeTarget === target
            const isSaving = savingTarget === target
            const disabled =
              savingTarget !== null ||
              pronunciation.loadingKey !== null ||
              (recorder.status !== 'idle' && !isActiveRecorder)

            const syllables = line.annotation.chars.flatMap((char) =>
              char.syllables.map((syllable) => syllable.syllable),
            )
            const lineKey = `std:line:${line.line.id}`
            const charPrefix = `std:char:${line.line.id}:`
            const activeCharKey =
              playback.activeKey?.startsWith(charPrefix) ? playback.activeKey : null
            const loadingCharKey =
              pronunciation.loadingKey?.startsWith(charPrefix)
                ? pronunciation.loadingKey
                : null

            return (
              <LyricLineCard
                key={line.line.id}
                line={line}
                recording={recording}
                recorderStatus={isActiveRecorder ? recorder.status : 'idle'}
                isActiveRecorder={isActiveRecorder}
                isSaving={isSaving}
                isPlaying={
                  Boolean(recording) &&
                  playback.activeKey === recording?.id &&
                  playback.state === 'playing'
                }
                isStandardLineActive={playback.activeKey === lineKey}
                isStandardLineLoading={pronunciation.loadingKey === lineKey}
                activeCharIndex={
                  activeCharKey ? Number(activeCharKey.slice(charPrefix.length)) : null
                }
                loadingCharIndex={
                  loadingCharKey ? Number(loadingCharKey.slice(charPrefix.length)) : null
                }
                elapsedMs={isActiveRecorder ? recorder.elapsedMs : 0}
                level={isActiveRecorder ? recorder.level : 0}
                disabled={disabled}
                onRecord={() => requestRecord(line.line.id)}
                onStop={() => {
                  void handleStopRecording()
                }}
                onPlay={() => {
                  if (recording) void playback.toggle(recording.id, recording)
                }}
                onDelete={() => requestDeleteRecording(line.line.id)}
                onPlayStandardLine={() => {
                  void pronunciation.playLine(line.line.id, line.line.text, syllables)
                }}
                onPlayChar={(charIndex: number, char: AnnotatedChar) => {
                  if (char.reading) {
                    void pronunciation.playCharacter(
                      line.line.id,
                      charIndex,
                      char.char,
                      char.reading,
                    )
                  }
                }}
              />
            )
          })}
        </section>

        <FullRecordingSection
          recording={fullRecording}
          recorderStatus={isFullActive ? recorder.status : 'idle'}
          isActive={isFullActive}
          isSaving={isFullSaving}
          isPlaying={
            Boolean(fullRecording) &&
            playback.activeKey === fullRecording?.id &&
            playback.state === 'playing'
          }
          elapsedMs={isFullActive ? recorder.elapsedMs : 0}
          level={isFullActive ? recorder.level : 0}
          disabled={fullDisabled}
          onStart={requestFullRecord}
          onStop={() => {
            void handleStopRecording()
          }}
          onPlay={() => {
            if (fullRecording) void playback.toggle(fullRecording.id, fullRecording)
          }}
          onDelete={requestDeleteFull}
        />

        <footer className={styles.about}>
          <h2 className={styles.aboutTitle}>关于数据</h2>
          <p>录音只保存在这台设备的浏览器里，不会上传到任何服务器。</p>
          <p>
            粤拼由 CanCLID ToJyutping（BSD-2-Clause）生成，词典数据来自 Rime-Cantonese（CC BY
            4.0）。单字标准发音来自粵音資料集叢（CC BY 4.0）；整行可选用 Azure 神经语音。
            标注为词典本调，不处理连读变调。
          </p>
          <button
            type="button"
            className={styles.settingsButton}
            onClick={() => setSettingsOpen(true)}
          >
            <Icon name="speaker" size={16} />
            发音设置
          </button>
        </footer>
      </main>

      {settingsOpen ? (
        <PronunciationSettingsDialog open onClose={() => setSettingsOpen(false)} />
      ) : null}

      <ConfirmDialog
        open={pendingRecordTarget !== null}
        title={
          pendingRecordTarget === FULL_RECORDING_TARGET ? '替换整段录音？' : '替换这句录音？'
        }
        description={
          pendingRecordTarget === FULL_RECORDING_TARGET
            ? '开始新的整段录音后，会替换当前的整段录音。'
            : '开始新的录音后，会替换当前这句的旧录音。'
        }
        confirmLabel="开始重录"
        onCancel={() => setPendingRecordTarget(null)}
        onConfirm={confirmReplaceRecording}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title={deleteTarget?.kind === 'full' ? '删除整段录音？' : '删除这句录音？'}
        description={
          deleteTarget?.kind === 'full'
            ? '整段录音会被永久删除。'
            : `${deleteTarget?.label ?? ''} 的录音会被永久删除。`
        }
        confirmLabel="删除录音"
        danger
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void confirmDeleteRecording()
        }}
      />
    </div>
  )
}
