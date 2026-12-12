import type { Recording } from '@domain'
import { Link } from 'react-router-dom'
import { formatDuration } from '../../lib/messages'
import { Icon } from '../ui/Icon'
import styles from './FullRecordingEntry.module.css'

export function FullRecordingEntry({
  songId,
  recording,
}: {
  songId: string
  recording?: Recording
}) {
  return (
    <Link
      to={`/songs/${songId}/full-recording`}
      className={styles.entry}
      aria-label={
        recording
          ? `进入整段录制，已有 ${formatDuration(recording.durationMs)} 录音`
          : '进入整段录制'
      }
    >
      <span className={styles.icon} aria-hidden="true">
        <Icon name="mic" size={20} />
      </span>
      <span className={styles.copy}>
        <span className={styles.title}>整段录制</span>
        <span className={styles.description}>
          {recording
            ? `已录 ${formatDuration(recording.durationMs)}，进入可回放、重录或删除`
            : '进入独立录音页，录完整首/整段并回放'}
        </span>
      </span>
      <span className={styles.status}>{recording ? '已录音' : '未录音'}</span>
      <Icon name="chevron" size={18} className={styles.chevron} />
    </Link>
  )
}
