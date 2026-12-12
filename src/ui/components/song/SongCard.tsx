import type { SongSummary } from '@application'
import { Link } from 'react-router-dom'
import { formatDate } from '../../lib/messages'
import { Icon } from '../ui/Icon'
import { ProgressBar } from '../ui/ProgressBar'
import styles from './SongCard.module.css'

export function SongCard({
  song,
  onDelete,
}: {
  song: SongSummary
  onDelete: (song: SongSummary) => void
}) {
  return (
    <article className={styles.card}>
      <div className={styles.body}>
        <p className={styles.meta}>
          {song.lineCount} 句 · 更新于 {formatDate(song.updatedAt)}
        </p>
        <h2 className={styles.title}>
          <Link to={`/songs/${song.id}`} className={styles.titleLink}>
            {song.title}
          </Link>
        </h2>
        <div className={styles.progress}>
          <ProgressBar
            value={song.recordedLineCount}
            total={song.lineCount}
            label={`${song.title}：已录 ${song.recordedLineCount} / ${song.lineCount} 句`}
          />
          <span className={styles.progressText}>
            已录 {song.recordedLineCount} / {song.lineCount} 句
          </span>
        </div>
      </div>

      <div className={styles.actions}>
        <Link to={`/songs/${song.id}`} className={styles.open}>
          开始练习
        </Link>
        <button
          type="button"
          className={styles.delete}
          onClick={() => onDelete(song)}
          aria-label={`删除歌曲 ${song.title}`}
        >
          <Icon name="trash" size={18} />
        </button>
      </div>
    </article>
  )
}
