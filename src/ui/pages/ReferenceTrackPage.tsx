import type { StudyView } from '@application'
import {
  activeLineIdAt,
  type LineTiming,
  type PickedAudioFile,
  type PickedLrcFile,
  type ReferenceTrack,
} from '@domain'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { JyutpingText } from '../components/lyrics/JyutpingText'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { ErrorBanner } from '../components/ui/ErrorBanner'
import { Icon } from '../components/ui/Icon'
import { useReferencePlayback } from '../hooks/useReferencePlayback'
import { actionErrorMessage, formatDuration } from '../lib/messages'
import { useServices } from '../providers/useServices'
import styles from './ReferenceTrackPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

interface SeekStyle extends CSSProperties {
  '--seek'?: string
}

export function ReferenceTrackPage() {
  const services = useServices()
  const navigate = useNavigate()
  const { songId } = useParams<{ songId: string }>()

  const [view, setView] = useState<StudyView | null>(null)
  const [track, setTrack] = useState<ReferenceTrack | null>(null)
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [actionError, setActionError] = useState<string | null>(null)
  const [importOpen, setImportOpen] = useState(false)
  const [pendingAudio, setPendingAudio] = useState<PickedAudioFile | null>(null)
  const [pendingLrc, setPendingLrc] = useState<PickedLrcFile | null>(null)
  const [importing, setImporting] = useState(false)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  const [removeOpen, setRemoveOpen] = useState(false)
  const [removing, setRemoving] = useState(false)

  const playback = useReferencePlayback(services.playback, track)
  const lineRefs = useRef(new Map<string, HTMLElement>())
  const manualScrollRef = useRef(false)
  const programmaticScrollRef = useRef(false)
  const programmaticScrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const activeLineId = track
    ? activeLineIdAt(track.lineTimings, playback.currentTimeMs)
    : null

  useEffect(() => {
    let cancelled = false
    if (!songId) return

    Promise.all([services.getStudyView(songId), services.getReferenceTrack(songId)])
      .then(([nextView, nextTrack]) => {
        if (cancelled) return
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
  }, [services, songId, reloadKey])

  useEffect(() => {
    if (!view) return
    document.title = `跟原曲 · ${view.song.title} · CantoneSing`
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

  function reload(): void {
    setStatus('loading')
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  function resetImportDraft(): void {
    setPendingAudio(null)
    setPendingLrc(null)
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
    if (!songId) return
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
    playback.stop()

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
      setTrack(result.track)
      setView((current) => (current ? { ...current, hasReferenceTrack: true } : current))
      setImportOpen(false)
      resetImportDraft()
      setSaveNotice('参考音已保存在这台设备。')
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setImporting(false)
    }
  }

  async function confirmRemove(): Promise<void> {
    if (!songId) return
    setRemoving(true)
    setActionError(null)
    setSaveNotice(null)
    playback.stop()

    try {
      await services.deleteReferenceTrack(songId)
      setTrack(null)
      setView((current) => (current ? { ...current, hasReferenceTrack: false } : current))
      setRemoveOpen(false)
      setImportOpen(false)
      resetImportDraft()
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setRemoving(false)
    }
  }

  async function togglePlayback(): Promise<void> {
    manualScrollRef.current = false
    await playback.toggle()
  }

  function seekToLine(timing: LineTiming): void {
    manualScrollRef.current = false
    playback.seek(timing.startMs)
  }

  function seekTo(timeMs: number): void {
    manualScrollRef.current = false
    playback.seek(timeMs)
  }

  const durationMs = playback.durationMs ?? 0
  const seekStyle: SeekStyle = {
    '--seek': durationMs > 0 ? `${Math.min(100, (playback.currentTimeMs / durationMs) * 100)}%` : '0%',
  }

  function header(backOnly = false) {
    return (
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.topRow}>
            <button
              type="button"
              className={styles.back}
              onClick={() => navigate(songId ? `/songs/${songId}` : '/')}
            >
              <Icon name="back" size={18} />
              返回歌词
            </button>
            <div className={styles.titleBlock}>
              <h1 className={styles.title}>跟原曲</h1>
              {view ? <p className={styles.songTitle}>{view.song.title}</p> : null}
            </div>
          </div>

          {!backOnly && track ? (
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
                  onClick={() => {
                    void togglePlayback()
                  }}
                >
                  <Icon name={playback.isPlaying ? 'pause' : 'play'} size={22} />
                </button>

                <div className={styles.trackInfo}>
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

                <div className={styles.playerActions}>
                  <button
                    type="button"
                    className={styles.quietButton}
                    aria-label="替换音频"
                    onClick={() => {
                      setActionError(null)
                      setSaveNotice(null)
                      resetImportDraft()
                      setImportOpen(true)
                    }}
                  >
                    替换
                  </button>
                  <button
                    type="button"
                    className={styles.quietButton}
                    aria-label="移除参考音"
                    onClick={() => setRemoveOpen(true)}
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
                max={durationMs > 0 ? durationMs : 1}
                step={100}
                value={Math.min(playback.currentTimeMs, durationMs > 0 ? durationMs : 1)}
                disabled={durationMs <= 0}
                aria-label="原曲播放进度"
                aria-valuetext={`${formatDuration(playback.currentTimeMs)}${
                  playback.durationMs ? `，共 ${formatDuration(playback.durationMs)}` : ''
                }`}
                onChange={(event) => seekTo(Number(event.target.value))}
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
          <ErrorBanner message="缺少歌曲 ID，无法打开跟原曲。" />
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
          <ErrorBanner message={loadError ?? '歌曲加载失败。'} onRetry={reload} />
        </main>
      </div>
    )
  }

  const showImportPanel = !track || importOpen
  const canSaveImport = Boolean(pendingAudio || (track && pendingLrc))

  return (
    <div className={styles.page}>
      {header()}

      <main className={styles.main}>
        <div className={styles.notices}>
          {playback.error ? (
            <ErrorBanner message={playback.error} onDismiss={playback.clearError} />
          ) : null}
          {actionError ? (
            <ErrorBanner message={actionError} onDismiss={() => setActionError(null)} />
          ) : null}
          {saveNotice ? (
            <p className={styles.successNotice} role="status">
              {saveNotice}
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
                    : '选择你合法拥有的原曲或伴奏；可再选一个 LRC 文件生成逐句时间轴。'}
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
                disabled={!canSaveImport || importing}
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
              <p className={styles.hint}>未导入 LRC，不做逐句高亮。你仍可播放原曲并对照歌词。</p>
            ) : null}
            {track.lrcText && track.unmatchedLrcCount > 0 ? (
              <p className={styles.warning}>
                有 {track.unmatchedLrcCount} 行 LRC 未能与歌词对应。原歌词保持不变，未对应的部分不会高亮。
              </p>
            ) : null}
            {track.lrcText && track.lineTimings.length > 0 ? (
              <p className={styles.hint}>点击任意已对齐的歌词行，可跳到该句在音频中的位置。</p>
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
            const isActive = activeLineId === line.line.id
            const className = [styles.line, timing ? styles.lineClickable : '', isActive ? styles.lineActive : '']
              .filter(Boolean)
              .join(' ')

            const content = (
              <>
                <span className={styles.lineIndex} aria-hidden="true">
                  {String(line.line.index + 1).padStart(2, '0')}
                </span>
                <span className={styles.lineText}>
                  <JyutpingText line={line.annotation} />
                </span>
                {timing ? (
                  <span className={styles.lineTime} aria-hidden="true">
                    {formatDuration(timing.startMs)}
                  </span>
                ) : null}
              </>
            )

            if (!timing) {
              return (
                <div
                  key={line.line.id}
                  className={className}
                  ref={(node) => {
                    if (node) lineRefs.current.set(line.line.id, node)
                    else lineRefs.current.delete(line.line.id)
                  }}
                >
                  {content}
                </div>
              )
            }

            return (
              <button
                key={line.line.id}
                type="button"
                className={className}
                aria-label={`跳到 ${formatDuration(timing.startMs)}：${line.line.text}`}
                aria-current={isActive ? 'true' : undefined}
                ref={(node) => {
                  if (node) lineRefs.current.set(line.line.id, node)
                  else lineRefs.current.delete(line.line.id)
                }}
                onClick={() => seekToLine(timing)}
              >
                {content}
              </button>
            )
          })}
        </section>

        <footer className={styles.about}>
          <h2 className={styles.aboutTitle}>关于原曲与版权</h2>
          <p>参考音频和 LRC 都是你从本机导入的文件，只保存在这台设备的浏览器里，不会上传。</p>
          <p>请仅导入你拥有使用授权的内容。CantoneSing 不分发歌曲、歌词或音频，也不提供流媒体、DRM 或下载来源。</p>
        </footer>
      </main>

      <ConfirmDialog
        open={removeOpen}
        title="移除参考音？"
        description="这首歌的音频与 LRC 时间轴会从本机删除，学习页的逐句录音不受影响。"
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
