import type { Recording } from '@domain'
import type { CSSProperties } from 'react'
import type { RecorderStatus } from '../../hooks/useRecorder'
import { formatDuration, recordingDurationMs } from '../../lib/messages'
import { Icon } from '../ui/Icon'
import { LevelMeter } from './LevelMeter'
import { RecordingTimer } from './RecordingTimer'
import styles from './ReferenceTakeBar.module.css'

export interface ActiveTakeSummary {
  label: string
  recording: Recording
}

interface SeekStyle extends CSSProperties {
  '--seek'?: string
}

export function ReferenceTakeBar({
  fullTake,
  activeTake,
  recorderStatus,
  recordingLabel,
  recordingReady,
  elapsedMs,
  level,
  isSaving,
  busy,
  state,
  currentTimeMs,
  durationMs,
  backingEnabled,
  backingVolume,
  onRecordFull,
  onPlayFull,
  onStop,
  onToggle,
  onSeek,
  onMute,
  onVolume,
  onClose,
  onReRecordFull,
  onDeleteFull,
}: {
  fullTake?: Recording
  activeTake: ActiveTakeSummary | null
  recorderStatus: RecorderStatus
  recordingLabel: string | null
  recordingReady: boolean
  elapsedMs: number
  level: number
  isSaving: boolean
  busy: boolean
  state: 'idle' | 'loading' | 'ready' | 'playing' | 'paused' | 'ended' | 'error'
  currentTimeMs: number
  durationMs: number
  backingEnabled: boolean
  backingVolume: number
  onRecordFull: () => void
  onPlayFull: () => void
  onStop: () => void
  onToggle: () => void
  onSeek: (timeMs: number) => void
  onMute: () => void
  onVolume: (volume: number) => void
  onClose: () => void
  onReRecordFull: () => void
  onDeleteFull: () => void
}) {
  const recorderActive = recorderStatus !== 'idle' || isSaving
  const recordingNow = recorderStatus === 'recording' && recordingReady
  const requesting = recorderStatus === 'requesting'
  const isPlaying = state === 'playing'
  const progress = durationMs > 0 ? Math.min(100, (currentTimeMs / durationMs) * 100) : 0
  const seekStyle: SeekStyle = { '--seek': `${progress}%` }

  return (
    <div className={styles.bar} role="group" aria-label="跟唱录音控制">
      {activeTake ? (
        <>
          <div className={styles.main}>
            <button
              type="button"
              className={styles.playButton}
              aria-label={isPlaying ? '暂停跟唱回放' : '播放跟唱回放'}
              disabled={state === 'loading'}
              onClick={onToggle}
            >
              <Icon name={isPlaying ? 'pause' : 'play'} size={20} />
            </button>
            <div className={styles.copy}>
              <p className={styles.title}>{activeTake.label}</p>
              <p className={styles.meta}>
                {formatDuration(currentTimeMs)} / {formatDuration(durationMs)}
                <span aria-hidden="true"> · </span>
                {backingEnabled ? '人声 + 原声' : '仅人声'}
              </p>
            </div>
            <button
              type="button"
              className={styles.iconButton}
              aria-label={backingEnabled ? '静音跟唱原声' : '开启跟唱原声'}
              title={backingEnabled ? '静音原声' : '开启原声'}
              onClick={onMute}
            >
              <Icon name={backingEnabled ? 'speaker' : 'speakerOff'} size={18} />
            </button>
            <button
              type="button"
              className={styles.iconButton}
              aria-label="关闭跟唱回放"
              title="关闭"
              onClick={onClose}
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <input
            className={styles.seek}
            style={seekStyle}
            type="range"
            min={0}
            max={durationMs > 0 ? durationMs : 1}
            step={100}
            value={Math.min(currentTimeMs, durationMs > 0 ? durationMs : 1)}
            disabled={durationMs <= 0}
            aria-label="跟唱回放进度"
            aria-valuetext={`${formatDuration(currentTimeMs)}，共 ${formatDuration(durationMs)}`}
            onChange={(event) => onSeek(Number(event.target.value))}
          />

          <label className={styles.volume}>
            <span className={styles.volumeLabel}>原声</span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={backingEnabled ? Math.round(backingVolume * 100) : 0}
              aria-label="跟唱原声音量"
              onChange={(event) => onVolume(Number(event.target.value) / 100)}
            />
            <span className={styles.volumeValue}>
              {backingEnabled ? `${Math.round(backingVolume * 100)}%` : '静音'}
            </span>
          </label>
        </>
      ) : recorderActive ? (
        <div className={styles.main}>
          <span className={styles.liveIcon} aria-hidden="true">
            <Icon name="mic" size={18} />
          </span>
          <div className={styles.copy}>
            <p className={styles.title}>{recordingLabel ?? '跟唱录音'}</p>
            <p className={styles.meta}>
              {requesting
                ? '正在请求麦克风…'
                : isSaving
                  ? '正在保存…'
                  : recordingReady
                    ? `已录 ${formatDuration(elapsedMs)} · 戴耳机可减少原声串入`
                    : '正在启动原声…'}
            </p>
          </div>
          {recordingNow && !isSaving ? (
            <>
              <RecordingTimer elapsedMs={elapsedMs} />
              <LevelMeter level={level} />
              <button
                type="button"
                className={styles.stopButton}
                aria-label="停止跟唱录音"
                onClick={onStop}
              >
                <Icon name="stop" size={18} />
                停止
              </button>
            </>
          ) : (
            <span className={styles.meta}>{isSaving ? '保存中…' : '请稍候…'}</span>
          )}
        </div>
      ) : fullTake ? (
        <div className={styles.main}>
          <span className={styles.liveIcon} aria-hidden="true">
            <Icon name="disc" size={18} />
          </span>
          <div className={styles.copy}>
            <p className={styles.title}>整段跟唱</p>
            <p className={styles.meta}>
              {formatDuration(recordingDurationMs(fullTake))}
              <span aria-hidden="true"> · </span>
              人声与原声双轨回放
            </p>
          </div>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="播放整段跟唱"
            title="播放整段跟唱"
            onClick={onPlayFull}
          >
            <Icon name="play" size={18} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="重录整段跟唱"
            title="重录整段跟唱"
            disabled={busy}
            onClick={onReRecordFull}
          >
            <Icon name="mic" size={18} />
          </button>
          <button
            type="button"
            className={styles.iconButton}
            aria-label="删除整段跟唱"
            title="删除整段跟唱"
            disabled={busy}
            onClick={onDeleteFull}
          >
            <Icon name="trash" size={18} />
          </button>
        </div>
      ) : (
        <div className={styles.main}>
          <span className={styles.liveIcon} aria-hidden="true">
            <Icon name="mic" size={18} />
          </span>
          <div className={styles.copy}>
            <p className={styles.title}>跟唱录音</p>
            <p className={styles.meta}>从当前原声位置开始，戴耳机可减少原声串入</p>
          </div>
          <button
            type="button"
            className={styles.recordButton}
            onClick={onRecordFull}
            disabled={busy}
          >
            <Icon name="mic" size={18} />
            录制整段
          </button>
        </div>
      )}
    </div>
  )
}
