import type { Recording } from '@domain'
import { formatDuration } from '../../lib/messages'
import type { RecorderStatus } from '../../hooks/useRecorder'
import { Icon } from '../ui/Icon'
import { LevelMeter } from './LevelMeter'
import { RecordingTimer } from './RecordingTimer'
import styles from './FullRecordingSection.module.css'

export function FullRecordingSection({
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
  onDelete: () => void
}) {
  const recordingNow = isActive && recorderStatus === 'recording'
  const busy = recorderStatus === 'requesting' || recorderStatus === 'stopping' || isSaving

  return (
    <section className={styles.section} aria-labelledby="full-recording-title">
      <div className={styles.copy}>
        <p className={styles.eyebrow}>Full passage</p>
        <h2 id="full-recording-title" className={styles.title}>
          整段录制
        </h2>
        <p className={styles.description}>
          一次录完整首或整段歌词，再回放自己的版本。最长 10 分钟，只存本机；不与歌词逐句对齐。
        </p>
      </div>

      <div className={styles.controls}>
        {isSaving ? <span className={styles.saving}>保存中…</span> : null}

        {recordingNow ? (
          <>
            <RecordingTimer elapsedMs={elapsedMs} />
            <LevelMeter level={level} />
            <button type="button" className={styles.stopButton} onClick={onStop}>
              <Icon name="stop" size={18} />
              停止录制
            </button>
          </>
        ) : isActive && busy ? (
          <span className={styles.busy}>
            {recorderStatus === 'requesting' ? '正在请求麦克风…' : '正在保存…'}
          </span>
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
                <span className={styles.duration}>{formatDuration(recording.durationMs)}</span>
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
    </section>
  )
}
