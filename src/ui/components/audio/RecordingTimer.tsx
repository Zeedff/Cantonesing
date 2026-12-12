import { formatDuration } from '../../lib/messages'
import styles from './RecordingTimer.module.css'

export function RecordingTimer({ elapsedMs }: { elapsedMs: number }) {
  const formatted = formatDuration(elapsedMs)

  return (
    <span className={styles.timer} aria-label={`录音时长 ${formatted}`}>
      <span className={styles.dot} aria-hidden="true" />
      {formatted}
    </span>
  )
}
