import type { StudyView } from '@application'
import type { AnnotatedChar, RecordedClip, Recording } from '@domain'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
import { useRecorder } from '../hooks/useRecorder'
import { useServices } from '../providers/useServices'
import styles from './SongPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

interface DeleteTarget {
  lineId: string
  recordingId: string
  lineText: string
}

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
  const [savingLineId, setSavingLineId] = useState<string | null>(null)
  const [pendingRecordLineId, setPendingRecordLineId] = useState<string | null>(null)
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

  async function persistRecording(lineId: string, clip: RecordedClip): Promise<void> {
    const currentView = view
    if (!currentView) return

    setSavingLineId(lineId)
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
      setSavingLineId(null)
    }
  }

  const recorder = useRecorder(services.recorder, {
    maxDurationMs: 60_000,
    onAutoStop: (lineId, clip) => {
      void persistRecording(lineId, clip)
    },
  })

  const recorderBusy = recorder.status !== 'idle' || savingLineId !== null

  function requestRecord(lineId: string): void {
    if (recorderBusy) return
    pronunciation.stop()

    if (recordingFor(lineId)) {
      setPendingRecordLineId(lineId)
      return
    }

    void recorder.start(lineId)
  }

  function confirmReplaceRecording(): void {
    const lineId = pendingRecordLineId
    setPendingRecordLineId(null)
    if (lineId) void recorder.start(lineId)
  }

  async function handleStopRecording(): Promise<void> {
    const result = await recorder.stop()
    if (result) await persistRecording(result.lineId, result.clip)
  }

  function requestDeleteRecording(lineId: string): void {
    const recording = recordingFor(lineId)
    if (!recording) return

    const line = view?.song.lines.find((candidate) => candidate.id === lineId)
    setDeleteTarget({
      lineId,
      recordingId: recording.id,
      lineText: line?.text ?? '',
    })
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
          {recorder.status === 'recording' && recorder.activeLineId
            ? `正在为第 ${
                (view.lines.find((line) => line.line.id === recorder.activeLineId)?.line.index ?? 0) + 1
              } 句录音`
            : savingLineId
              ? '正在保存录音'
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

        {view.recordedLineCount === 0 && !micNoticeDismissed ? (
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
            const isActiveRecorder = recorder.activeLineId === line.line.id
            const isSaving = savingLineId === line.line.id
            const disabled =
              savingLineId !== null ||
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

        <section className={styles.fullRecording} aria-labelledby="full-recording-title">
          <div>
            <p className={styles.eyebrow}>Next version</p>
            <h2 id="full-recording-title" className={styles.fullTitle}>
              整段录制
            </h2>
            <p className={styles.fullDescription}>
              录下整首或整段歌词并回放。当前版本请先按句练习。
            </p>
          </div>
          <button type="button" className={styles.fullButton} disabled aria-disabled="true">
            即将支持
          </button>
        </section>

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
        open={pendingRecordLineId !== null}
        title="替换这句录音？"
        description="开始新的录音后，会替换当前这句的旧录音。"
        confirmLabel="开始重录"
        onCancel={() => setPendingRecordLineId(null)}
        onConfirm={confirmReplaceRecording}
      />

      <ConfirmDialog
        open={deleteTarget !== null}
        title="删除这句录音？"
        description={`「${deleteTarget?.lineText ?? ''}」的录音会被永久删除。`}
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
