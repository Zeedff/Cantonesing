import styles from './ProgressBar.module.css'

export function ProgressBar({
  value,
  total,
  label,
}: {
  value: number
  total: number
  label?: string
}) {
  const percent = total > 0 ? Math.min(100, Math.round((value / total) * 100)) : 0

  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      aria-label={label ?? `已完成 ${value} / ${total}`}
    >
      <span className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  )
}
