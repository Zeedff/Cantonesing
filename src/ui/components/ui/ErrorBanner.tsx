import styles from './ErrorBanner.module.css'
import { Icon } from './Icon'

export function ErrorBanner({
  message,
  onRetry,
  onDismiss,
}: {
  message: string
  onRetry?: () => void
  onDismiss?: () => void
}) {
  return (
    <div className={styles.banner} role="alert">
      <Icon name="alert" size={18} className={styles.icon} />
      <p className={styles.message}>{message}</p>
      <div className={styles.actions}>
        {onRetry ? (
          <button type="button" className={styles.action} onClick={onRetry}>
            重试
          </button>
        ) : null}
        {onDismiss ? (
          <button type="button" className={styles.action} onClick={onDismiss} aria-label="关闭提示">
            关闭
          </button>
        ) : null}
      </div>
    </div>
  )
}
