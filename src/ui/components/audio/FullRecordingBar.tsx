import type { Recording } from '@domain'
import { formatDuration } from '../../lib/messages'
import type { RecorderStatus } from '../../hooks/useRecorder'
import { Icon } from '../ui/Icon'
import { LevelMeter } from './LevelMeter'
import { RecordingTimer } from './RecordingTimer'
import styles from './FullRecordingBar.module.css'

export function FullRecordingBar({
  recording,
  recorderStatus,
  isActive,
  isSaving,
  isPlaying,
  elapsedMs,
  level,
  disabled,
  onStart,
  onStop,
  onPlay,
  onExport,
  onDelete,
}: {
  recording?: Recording
  recorderStatus: RecorderStatus
  isActive: boolean
  isSaving: boolean
  isPlaying: boolean
  elapsedMs: number
  level: number
  disabled: boolean
  onStart: () => void
  onStop: () => void
  onPlay: () => void
  onExport: () => void
  onDelete: () => void
}) {
  const recordingNow = isActive && recorderStatus === 'recording'
  const busy = recorderStatus === 'requesting' || recorderStatus === 'stopping' || isSaving

  return (
    <div className={styles.bar} role="group" aria-label="整段录音控制">
      <div className={styles.status}>
        {recordingNow ? (
          <>
            <RecordingTimer elapsedMs={elapsedMs} />
            <LevelMeter level={level} />
            <span className={styles.meta}>正在录音</span>
          </>
        ) : isSaving ? (
          <span className={styles.meta}>保存中…</span>
        ) : isActive && busy ? (
          <span className={styles.meta}>
            {recorderStatus === 'requesting' ? '正在请求麦克风…' : '正在保存…'}
          </span>
        ) : recording ? (
          <span className={styles.meta}>已录 {formatDuration(recording.durationMs)} · 最长 5 分钟</span>
        ) : (
          <span className={styles.meta}>最长 5 分钟 · 只存本机</span>
        )}
      </div>

      <div className={styles.actions}>
        {recordingNow ? (
          <button type="button" className={styles.stopButton} onClick={onStop}>
            <Icon name="stop" size={18} />
            停止录制
          </button>
        ) : isActive && busy ? (
          <span className={styles.meta}>{isSaving ? '保存中…' : '请稍候…'}</span>
        ) : (
          <>
            {recording ? (
              <>
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={onPlay}
                  disabled={disabled}
                  aria-label={isPlaying ? '暂停整段录音' : '回放整段录音'}
                  title={isPlaying ? '暂停整段录音' : '回放整段录音'}
                >
                  <Icon name={isPlaying ? 'pause' : 'play'} size={18} />
                </button>
              </>
            ) : null}

            <button
              type="button"
              className={styles.recordButton}
              onClick={onStart}
              disabled={disabled || busy}
            >
              <Icon name="mic" size={18} />
              {recording ? '重新录制整段' : '开始整段录音'}
            </button>

            {recording ? (
              <button
                type="button"
                className={styles.iconButton}
                onClick={onExport}
                disabled={disabled}
                aria-label="导出整段录音"
                title="导出原始录音文件"
              >
                <Icon name="download" size={18} />
              </button>
            ) : null}

            {recording ? (
              <button
                type="button"
                className={styles.iconButton}
                onClick={onDelete}
                disabled={disabled}
                aria-label="删除整段录音"
                title="删除整段录音"
              >
                <Icon name="trash" size={18} />
              </button>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
