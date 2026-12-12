import type { RecorderStatus } from '../../hooks/useRecorder'
import { Icon } from '../ui/Icon'
import styles from './RecordButton.module.css'

function labelFor(status: RecorderStatus, hasRecording: boolean): string {
  switch (status) {
    case 'requesting':
      return '请求麦克风…'
    case 'recording':
      return '停止'
    case 'stopping':
      return '保存中…'
    default:
      return hasRecording ? '重录' : '录音'
  }
}

export function RecordButton({
  status,
  hasRecording,
  disabled,
  onClick,
}: {
  status: RecorderStatus
  hasRecording: boolean
  disabled: boolean
  onClick: () => void
}) {
  const label = labelFor(status, hasRecording)
  const recording = status === 'recording'
  const busy = status === 'requesting' || status === 'stopping'

  return (
    <button
      type="button"
      className={`${styles.button} ${recording ? styles.recording : ''}`}
      onClick={onClick}
      disabled={disabled || busy}
      aria-label={label}
      aria-pressed={recording}
      title={label}
    >
      <span className={styles.iconWrap}>
        <Icon name={recording ? 'stop' : 'mic'} size={20} />
      </span>
      <span className={styles.label}>{label}</span>
    </button>
  )
}
