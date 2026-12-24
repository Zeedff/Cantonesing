import type { StudyLine } from '@application'
import type { AnnotatedChar, Recording } from '@domain'
import type { RecorderStatus } from '../../hooks/useRecorder'
import { formatDuration, recordingDurationMs } from '../../lib/messages'
import { LevelMeter } from '../audio/LevelMeter'
import { RecordButton } from '../audio/RecordButton'
import { RecordingTimer } from '../audio/RecordingTimer'
import { Icon } from '../ui/Icon'
import styles from './LyricLineCard.module.css'
import { JyutpingText } from './JyutpingText'

export function LyricLineCard({
  line,
  recording,
  recorderStatus,
  isActiveRecorder,
  isSaving,
  isPlaying,
  isStandardLineActive,
  isStandardLineLoading,
  activeCharIndex,
  loadingCharIndex,
  elapsedMs,
  level,
  disabled,
  onRecord,
  onStop,
  onPlay,
  onDelete,
  onPlayStandardLine,
  onPlayChar,
}: {
  line: StudyLine
  recording?: Recording
  recorderStatus: RecorderStatus
  isActiveRecorder: boolean
  isSaving: boolean
  isPlaying: boolean
  isStandardLineActive: boolean
  isStandardLineLoading: boolean
  activeCharIndex: number | null
  loadingCharIndex: number | null
  elapsedMs: number
  level: number
  disabled: boolean
  onRecord: () => void
  onStop: () => void
  onPlay: () => void
  onDelete: () => void
  onPlayStandardLine: () => void
  onPlayChar: (charIndex: number, char: AnnotatedChar) => void
}) {
  const recordingNow = isActiveRecorder && recorderStatus === 'recording'
  const cardClass = [
    styles.card,
    recordingNow ? styles.cardRecording : '',
    isPlaying || isStandardLineActive ? styles.cardPlaying : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article className={cardClass} aria-label={`第 ${line.line.index + 1} 句`}>
      <span className={styles.index} aria-hidden="true">
        {String(line.line.index + 1).padStart(2, '0')}
      </span>

      <div className={styles.lyrics}>
        <JyutpingText
          line={line.annotation}
          groupLabel={`第 ${line.line.index + 1} 句歌词逐字发音`}
          onPlayChar={onPlayChar}
          activeCharIndex={activeCharIndex}
          loadingCharIndex={loadingCharIndex}
          disabled={disabled || recordingNow}
        />
      </div>

      <div className={styles.controls} role="group" aria-label="本句操作">
        <button
          type="button"
          className={`${styles.iconButton} ${styles.referenceButton} ${
            isStandardLineActive ? styles.referenceActive : ''
          }`}
          onClick={onPlayStandardLine}
          disabled={disabled || isStandardLineLoading || isActiveRecorder}
          aria-label={isStandardLineActive ? '暂停整行标准读音' : '播放整行标准读音'}
          aria-pressed={isStandardLineActive}
          title={
            isStandardLineLoading
              ? '正在生成标准读音…'
              : isStandardLineActive
                ? '暂停整行标准读音'
                : '播放整行标准读音'
          }
        >
          <Icon
            name={isStandardLineActive ? 'pause' : 'speaker'}
            size={18}
            className={isStandardLineLoading ? styles.spinnerIcon : undefined}
          />
          <span>{isStandardLineActive ? '暂停' : '标准'}</span>
        </button>
        {recordingNow ? (
          <>
            <RecordButton
              status={recorderStatus}
              hasRecording={Boolean(recording)}
              disabled={false}
              onClick={onStop}
            />
            <div className={styles.live}>
              <RecordingTimer elapsedMs={elapsedMs} />
              <LevelMeter level={level} />
            </div>
          </>
        ) : (
          <>
            <RecordButton
              status={isActiveRecorder ? recorderStatus : 'idle'}
              hasRecording={Boolean(recording)}
              disabled={disabled}
              onClick={onRecord}
            />
            {isSaving ? <span className={styles.saving}>保存中…</span> : null}

            {recording ? (
              <>
                <button
                  type="button"
                  className={`${styles.iconButton} ${styles.playback}`}
                  onClick={onPlay}
                  disabled={disabled}
                  aria-label={isPlaying ? '暂停回放' : '回放录音'}
                  aria-description={formatDuration(recordingDurationMs(recording))}
                  title={isPlaying ? '暂停回放' : '回放录音'}
                >
                  <Icon name={isPlaying ? 'pause' : 'play'} size={18} />
                  <span className={styles.duration}>{formatDuration(recordingDurationMs(recording))}</span>
                </button>
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={onDelete}
                  disabled={disabled}
                  aria-label="删除这句录音"
                  title="删除录音"
                >
                  <Icon name="trash" size={18} />
                </button>
              </>
            ) : null}
          </>
        )}
      </div>
    </article>
  )
}
