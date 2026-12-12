import type { StudyView } from '@application'
import type { RecordedClip, Recording } from '@domain'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { FullRecordingBar } from '../components/audio/FullRecordingBar'
import { JyutpingText } from '../components/lyrics/JyutpingText'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ErrorBanner } from '../components/ui/ErrorBanner'
import { Icon } from '../components/ui/Icon'
import { usePlayback } from '../hooks/usePlayback'
import { FULL_RECORDING_TARGET, useRecorder } from '../hooks/useRecorder'
import { actionErrorMessage } from '../lib/messages'
import { useServices } from '../providers/useServices'
import styles from './FullRecordingPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

const FULL_MAX_DURATION_MS = 5 * 60 * 1000

export function FullRecordingPage() {
  const services = useServices()
  const navigate = useNavigate()
  const { songId } = useParams<{ songId: string }>()

  const [view, setView] = useState<StudyView | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pendingRecord, setPendingRecord] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [leaveOpen, setLeaveOpen] = useState(false)
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null)

  const playback = usePlayback(services.playback)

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
    document.title = `整段录制 · ${view.song.title} · CantoneSing`
    return () => {
      document.title = 'CantoneSing'
    }
  }, [view])

  const fullRecording: Recording | undefined = view?.recordings.find(
    (recording) => recording.kind === 'user' && recording.scope.kind === 'full',
  )

  async function persist(clip: RecordedClip): Promise<void> {
    const currentView = view
    if (!currentView) return

    setSaving(true)
    setActionError(null)
    try {
      await services.saveFullRecording({
        songId: currentView.song.id,
        clip,
        previousId: fullRecording?.id,
      })
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  const recorder = useRecorder(services.recorder, {
    onAutoStop: (target, clip) => {
      if (target === FULL_RECORDING_TARGET) void persist(clip)
    },
  })

  const isActive = recorder.activeTarget === FULL_RECORDING_TARGET
  const busy = recorder.status !== 'idle' || saving
  const disabled = saving || recorder.status !== 'idle'

  function startRecording(): void {
    void recorder.start(FULL_RECORDING_TARGET, { maxDurationMs: FULL_MAX_DURATION_MS })
  }

  function requestRecord(): void {
    if (busy) return
    playback.stop()
    if (fullRecording) {
      setPendingRecord(true)
      return
    }
    startRecording()
  }

  function confirmReplace(): void {
    setPendingRecord(false)
    startRecording()
  }

  async function stopRecording(): Promise<void> {
    const result = await recorder.stop()
    if (result?.target === FULL_RECORDING_TARGET) await persist(result.clip)
  }

  function exportRecording(): void {
    if (!fullRecording || !view) return
    setActionError(null)
    try {
      const name = services.exportFullRecording(view.song.title, fullRecording)
      setDownloadNotice(`已开始下载：${name}`)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    }
  }

  async function confirmDelete(): Promise<void> {
    if (!fullRecording) return
    setDeleting(true)
    setDownloadNotice(null)
    setActionError(null)
    playback.stop()
    try {
      await services.deleteRecording(fullRecording.id)
      setDeleteOpen(false)
      setReloadKey((key) => key + 1)
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  function requestBack(): void {
    if (recorder.status !== 'idle' || saving) {
      setLeaveOpen(true)
      return
    }
    navigate(songId ? `/songs/${songId}` : '/')
  }

  function confirmLeave(): void {
    recorder.cancel()
    setLeaveOpen(false)
    navigate(songId ? `/songs/${songId}` : '/')
  }

  function header(backOnly = false) {
    return (
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.topRow}>
            <button type="button" className={styles.back} onClick={requestBack}>
              <Icon name="back" size={18} />
              返回歌词
            </button>
            <div className={styles.titleBlock}>
              <p className={styles.eyebrow}>Full passage</p>
              <h1 className={styles.title}>整段录制</h1>
              {view ? <p className={styles.songTitle}>{view.song.title}</p> : null}
            </div>
          </div>

          {!backOnly && view ? (
            <FullRecordingBar
              recording={fullRecording}
              recorderStatus={isActive ? recorder.status : 'idle'}
              isActive={isActive}
              isSaving={saving}
              isPlaying={
                Boolean(fullRecording) &&
                playback.activeKey === fullRecording?.id &&
                playback.state === 'playing'
              }
              elapsedMs={isActive ? recorder.elapsedMs : 0}
              level={isActive ? recorder.level : 0}
              disabled={disabled}
              onStart={requestRecord}
              onStop={() => {
                void stopRecording()
              }}
              onPlay={() => {
                if (fullRecording) void playback.toggle(fullRecording.id, fullRecording)
              }}
              onExport={exportRecording}
              onDelete={() => setDeleteOpen(true)}
            />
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
          <ErrorBanner message="缺少歌曲 ID，无法进入整段录制。" />
        </main>
      </div>
    )
  }

  if (status === 'loading') {
    return (
      <div className={styles.page}>
        {header(true)}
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
        {header(true)}
        <main className={styles.main}>
          <ErrorBanner
            message={loadError ?? '歌曲加载失败。'}
            onRetry={() => setReloadKey((key) => key + 1)}
          />
        </main>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      {header()}

      <main className={styles.main}>
        <div className={styles.notices}>
          {recorder.error ? (
            <ErrorBanner message={recorder.error} onDismiss={recorder.clearError} />
          ) : null}
          {playback.error ? (
            <ErrorBanner message={playback.error} onDismiss={playback.clearError} />
          ) : null}
          {actionError ? (
            <ErrorBanner message={actionError} onDismiss={() => setActionError(null)} />
          ) : null}
          {downloadNotice ? (
            <p className={styles.notice} role="status">
              {downloadNotice}
            </p>
          ) : null}
        </div>

        <p className={styles.hint}>
          边录音边看歌词。这里是整段录音，不做逐句对齐，也不涉及原曲音频。
        </p>

        <section className={styles.lyrics} aria-label="全部歌词">
          {view.lines.map((line) => (
            <article key={line.line.id} className={styles.line}>
              <span className={styles.lineIndex} aria-hidden="true">
                {String(line.line.index + 1).padStart(2, '0')}
              </span>
              <JyutpingText line={line.annotation} />
            </article>
          ))}
        </section>
      </main>

      <ConfirmDialog
        open={pendingRecord}
        title="替换整段录音？"
        description="开始新的整段录音后，会替换当前的整段录音。"
        confirmLabel="开始重录"
        onCancel={() => setPendingRecord(false)}
        onConfirm={confirmReplace}
      />

      <ConfirmDialog
        open={deleteOpen}
        title="删除整段录音？"
        description="这段整段录音会被永久删除。"
        confirmLabel="删除录音"
        danger
        busy={deleting}
        onCancel={() => setDeleteOpen(false)}
        onConfirm={() => {
          void confirmDelete()
        }}
      />

      <ConfirmDialog
        open={leaveOpen}
        title="离开并放弃本次录音？"
        description="正在录音或保存中，离开会丢弃尚未保存的内容。"
        confirmLabel="离开"
        danger
        onCancel={() => setLeaveOpen(false)}
        onConfirm={confirmLeave}
      />
    </div>
  )
}
