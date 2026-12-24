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
  const hasLyrics = song.lineCount > 0
  const progress = `已录 ${song.recordedLineCount} / ${song.lineCount} 句`

  return (
    <article className={styles.card}>
      <div className={styles.summary}>
        <h2 className={styles.title}>{song.title}</h2>
        <p className={styles.meta}>
          {!hasLyrics && '待录入歌词 · '}更新于 {formatDate(song.updatedAt)}
        </p>
      </div>

      {hasLyrics ? (
        <div className={styles.progress}>
          <ProgressBar
            value={song.recordedLineCount}
            total={song.lineCount}
            label={`${song.title}：${progress}`}
          />
          <span>{progress}</span>
        </div>
      ) : (
        <span className={styles.hint}>在逐句跟读页录入歌词</span>
      )}

      <Link
        to={`/songs/${song.id}`}
        className={styles.open}
        aria-label={`进入练习：${song.title}`}
      >
        进入练习
      </Link>
      <button
        type="button"
        className={styles.delete}
        onClick={() => onDelete(song)}
        aria-label={`删除歌曲 ${song.title}`}
      >
        <Icon name="trash" size={18} />
      </button>
    </article>
  )
}
