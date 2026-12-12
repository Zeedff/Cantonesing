import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon'
import styles from './FullRecordingEntry.module.css'

export function ReferenceTrackEntry({
  songId,
  hasReferenceTrack,
}: {
  songId: string
  hasReferenceTrack: boolean
}) {
  return (
    <Link
      to={`/songs/${songId}/reference`}
      className={styles.entry}
      aria-label={hasReferenceTrack ? '进入跟原曲，已导入音频' : '进入跟原曲'}
    >
      <span className={styles.icon} aria-hidden="true">
        <Icon name="disc" size={21} />
      </span>
      <span className={styles.copy}>
        <span className={styles.title}>跟原曲</span>
        <span className={styles.description}>
          {hasReferenceTrack
            ? '播放你导入的原曲，按 LRC 时间轴逐句跟唱'
            : '导入本机原曲与 LRC，边听边跟唱'}
        </span>
      </span>
      <span className={styles.status}>{hasReferenceTrack ? '已导入' : '未导入'}</span>
      <Icon name="chevron" size={18} className={styles.chevron} />
    </Link>
  )
}
