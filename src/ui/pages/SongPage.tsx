import type { StudyView } from '@application'
import type { AnnotatedChar, RecordedClip, Recording } from '@domain'
import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { ToneLegend } from '../components/lyrics/ToneLegend'
import { LyricLineCard } from '../components/lyrics/LyricLineCard'
import { LyricsDialog } from '../components/song/LyricsDialog'
import { PronunciationSettingsDialog } from '../components/settings/PronunciationSettingsDialog'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ErrorBanner } from '../components/ui/ErrorBanner'
import { Icon } from '../components/ui/Icon'
import {
  PracticeModeSwitch,
  type WorkspaceNavigationState,
} from '../components/navigation/PracticeModeSwitch'
import { WorkspaceMenu } from '../components/navigation/WorkspaceMenu'
import { ProgressBar } from '../components/ui/ProgressBar'
import { actionErrorMessage } from '../lib/messages'
import { usePlayback } from '../hooks/usePlayback'
import { usePronunciation } from '../hooks/usePronunciation'
import { lineRecordingTarget, useRecorder, type RecorderTarget } from '../hooks/useRecorder'
import { useSongWorkspace } from '../hooks/useSongWorkspace'
import { useServices } from '../providers/useServices'
import {
  getCachedStudyView,
  setCachedStudyView,
} from '../state/workspaceCache'
import styles from './SongPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

interface DeleteTarget {
  lineId: string
  recordingId: string
  label: string
}

const LINE_MAX_DURATION_MS = 60_000

export function SongPage() {
  const services = useServices()
  const navigate = useNavigate()
  const location = useLocation()
  const { songId } = useParams<{ songId: string }>()
  const navigationState = location.state as WorkspaceNavigationState | null
  const { stopReference } = useSongWorkspace()

  const cachedView = songId ? getCachedStudyView(songId) : null
  const [view, setView] = useState<StudyView | null>(cachedView)
  const [status, setStatus] = useState<LoadStatus>(cachedView ? 'ready' : 'loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [actionError, setActionError] = useState<string | null>(null)
  const [micNoticeDismissed, setMicNoticeDismissed] = useState(false)
  const [savingTarget, setSavingTarget] = useState<RecorderTarget | null>(null)
  const [pendingRecordTarget, setPendingRecordTarget] = useState<RecorderTarget | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [lyricsOpen, setLyricsOpen] = useState(false)
  const [clearOpen, setClearOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [clearNotice, setClearNotice] = useState<string | null>(null)

  const playback = usePlayback(services.playback)
  const pronunciation = usePronunciation(
    services.pronunciation,
    playback,
    () => services.speechSettings.load().pronunciationRate,
    stopReference,
  )

  useEffect(() => {
    let cancelled = false
    if (!songId) return
    if (getCachedStudyView(songId) && reloadKey === 0) return

    services
      .getStudyView(songId)
      .then((nextView) => {
        if (cancelled) return
        setCachedStudyView(songId, nextView)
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
    document.title = `${view.song.title} · 逐句跟读 · CantoneSing`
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

  const recorder = useRecorder(services.recorder, {
    onAutoStop: (target, clip) => {
      if (target.startsWith('line:')) void persistLineRecording(target.slice(5), clip)
    },
  })

  const recorderBusy = recorder.status !== 'idle' || savingTarget !== null
  const clearDisabled =
    recorderBusy || pronunciation.loadingKey !== null || clearing || !view?.recordings.length

  function startRecorder(target: RecorderTarget): void {
    void recorder.start(target, { maxDurationMs: LINE_MAX_DURATION_MS })
  }

  function requestRecord(lineId: string): void {
    if (recorderBusy) return
    stopReference()
    pronunciation.stop()

    const target = lineRecordingTarget(lineId)
    if (recordingFor(lineId)) {
      setPendingRecordTarget(target)
      return
    }
    startRecorder(target)
  }

  function confirmReplaceRecording(): void {
    const target = pendingRecordTarget
    setPendingRecordTarget(null)
    if (target) startRecorder(target)
  }

  async function handleStopRecording(): Promise<void> {
    const result = await recorder.stop()
    if (result) await persistLineRecording(result.target.slice(5), result.clip)
  }

  function requestDeleteRecording(lineId: string): void {
    const recording = recordingFor(lineId)
    if (!recording) return

    const line = view?.song.lines.find((candidate) => candidate.id === lineId)
    setDeleteTarget({
      lineId,
      recordingId: recording.id,
      label: `「${line?.text ?? ''}」`,
    })
  }

  async function confirmClearRecordings(): Promise<void> {
    if (!view || clearDisabled) return

    setClearing(true)
    setActionError(null)
    setClearNotice(null)
    stopReference()
    playback.stop()
    pronunciation.stop()
    try {
      await services.clearSongRecordings(view.song.id)
      setClearOpen(false)
      setClearNotice('已清除本歌全部录音。歌曲、歌词、原声与 LRC 都保留。')
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setClearing(false)
    }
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

  async function saveLyrics(lyricsText: string): Promise<void> {
    if (!songId || !view) return
    stopReference()
    playback.stop()
    pronunciation.stop()
    await services.updateSongLyrics({ songId, lyricsText })
    setLyricsOpen(false)
    setReloadKey((key) => key + 1)
  }

  function workspaceHeader(currentView: StudyView | null) {
    if (!songId) return null

    const title = currentView?.song.title ?? navigationState?.songTitle
    const recordedLineCount =
      currentView?.recordedLineCount ?? navigationState?.recordedLineCount
    const totalLineCount = currentView?.totalLineCount ?? navigationState?.totalLineCount
    const recordingCount =
      currentView?.recordings.length ?? navigationState?.recordingCount ?? 0
    const progressKnown =
      recordedLineCount !== undefined && totalLineCount !== undefined
    const hasProgress = progressKnown && totalLineCount > 0
    const tabsDisabled = Boolean(currentView) && (recorderBusy || clearing)
    const headerClearDisabled =
      !currentView || status !== 'ready' || clearDisabled

    return (
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.topRow}>
            <button type="button" className={styles.back} onClick={() => navigate('/')}>
              <Icon name="back" size={18} />
              歌曲库
            </button>

            <div className={styles.titleBlock}>
              <h1 className={styles.title}>
                {title ?? (
                  <span className={styles.titleSkeleton} aria-label="正在加载歌曲" />
                )}
              </h1>
            </div>

            <div className={styles.menuSlot}>
              <WorkspaceMenu
                recordingCount={recordingCount}
                clearDisabled={headerClearDisabled}
                editDisabled={!currentView || recorderBusy || clearing}
                onEditLyrics={() => setLyricsOpen(true)}
                onOpenSettings={() => setSettingsOpen(true)}
                onClearRecordings={() => {
                  setClearNotice(null)
                  setClearOpen(true)
                }}
              />
            </div>
          </div>

          <div className={styles.modeRow}>
            <PracticeModeSwitch
              songId={songId}
              songTitle={title ?? ''}
              recordedLineCount={recordedLineCount ?? 0}
              totalLineCount={totalLineCount ?? 0}
              recordingCount={recordingCount}
              disabled={tabsDisabled}
            />
          </div>

          <div className={styles.headerProgress}>
            {hasProgress ? (
              <>
                <div className={styles.progressBar}>
                  <ProgressBar
                    value={recordedLineCount}
                    total={totalLineCount}
                    label={`${title ?? '歌曲'}：已录 ${recordedLineCount} / ${totalLineCount} 句`}
                  />
                </div>
                <span className={styles.progressText}>
                  已录 {recordedLineCount} / {totalLineCount} 句
                </span>
              </>
            ) : progressKnown ? (
              <span className={styles.progressText}>待录入歌词</span>
            ) : (
              <>
                <span className={styles.progressSkeleton} aria-hidden="true" />
                <span className={styles.progressTextSkeleton} aria-label="正在加载录音进度" />
              </>
            )}
          </div>
        </div>
      </header>
    )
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
        {workspaceHeader(view)}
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
        {workspaceHeader(view)}
        <main className={styles.main}>
          <ErrorBanner message={loadError ?? '歌曲加载失败。'} onRetry={reload} />
        </main>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {workspaceHeader(view)}

      <main className={styles.main}>
        <div className="sr-only" aria-live="polite">
          {recorder.status === 'recording' && recorder.activeTarget
            ? `正在为第 ${
                (view.lines.find(
                  (line) => line.line.id === recorder.activeTarget?.slice(5),
                )?.line.index ?? 0) + 1
              } 句录音`
            : savingTarget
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
          {clearNotice ? (
            <p className={styles.successNotice} role="status">
              {clearNotice}
            </p>
          ) : null}
        </div>

        {view.lines.length > 0 && view.recordedLineCount === 0 && !micNoticeDismissed ? (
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

        {view.lines.length === 0 ? (
          <section className={styles.emptyLyrics} aria-label="歌词">
            <h2>还没有歌词</h2>
            <p>
              可以先手动录入歌词，或到原曲跟唱导入带 LRC 的原曲，自动生成歌词和时间轴。
            </p>
            <button type="button" className={styles.primaryAction} onClick={() => setLyricsOpen(true)}>
              <Icon name="edit" size={18} />
              录入歌词
            </button>
          </section>
        ) : (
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
                  if (recording) {
                    stopReference()
                    void playback.toggle(
                      recording.id,
                      recording,
                      1,
                      recording.referenceSync?.vocalSkipMs ?? 0,
                    )
                  }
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
        )}

        <ToneLegend />

        <footer className={styles.about}>
          <h2 className={styles.aboutTitle}>关于数据</h2>
          <p>录音只保存在这台设备的浏览器里，不会上传到任何服务器。</p>
          <p>
            粤拼由 CanCLID ToJyutping（BSD-2-Clause）生成，词典数据来自 Rime-Cantonese（CC BY
            4.0）。单字标准发音来自粵音資料集叢（CC BY 4.0）；整行可选用 Azure 神经语音。
            标注为词典本调，不处理连读变调。
          </p>
        </footer>
      </main>

      {lyricsOpen ? (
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
        open={pendingRecordTarget !== null}
        title="替换这句录音？"
        description="开始新的录音后，会替换当前这句的旧录音。"
        confirmLabel="开始重录"
        onCancel={() => setPendingRecordTarget(null)}
        onConfirm={confirmReplaceRecording}
      />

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
        open={deleteTarget !== null}
        title="删除这句录音？"
        description={`${deleteTarget?.label ?? ''} 的录音会被永久删除。`}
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
