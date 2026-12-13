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

  return (
    <article className={styles.card}>
      <div className={styles.body}>
        <p className={styles.meta}>
          {hasLyrics ? `${song.lineCount} 句` : '待录入歌词'} · 更新于{' '}
          {formatDate(song.updatedAt)}
        </p>
        <h2 className={styles.title}>{song.title}</h2>
        <div className={styles.progress}>
          {hasLyrics ? (
            <>
              <ProgressBar
                value={song.recordedLineCount}
                total={song.lineCount}
                label={`${song.title}：已录 ${song.recordedLineCount} / ${song.lineCount} 句`}
              />
              <span className={styles.progressText}>
                已录 {song.recordedLineCount} / {song.lineCount} 句
              </span>
            </>
          ) : (
            <span className={styles.progressText}>在逐句跟读页录入歌词</span>
          )}
        </div>
      </div>

      <div className={styles.actions}>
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
      </div>
    </article>
  )
}
