import { useEffect, useRef, useState } from 'react'
import { Icon } from '../ui/Icon'
import styles from './WorkspaceMenu.module.css'

export function WorkspaceMenu({
  recordingCount,
  clearDisabled,
  onOpenSettings,
  onClearRecordings,
}: {
  recordingCount: number
  clearDisabled: boolean
  onOpenSettings: () => void
  onClearRecordings: () => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: PointerEvent) => {
      const menu = ref.current
      if (event.target instanceof Node && !menu?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  return (
    <div ref={ref} className={styles.menu}>
      <button
        type="button"
        className={styles.trigger}
        aria-label="更多操作"
        aria-expanded={open}
        title="更多操作"
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name="more" size={20} />
      </button>
      {open ? (
        <div className={styles.panel}>
          <button
            type="button"
            className={styles.item}
            onClick={() => {
              setOpen(false)
              onOpenSettings()
            }}
          >
            <Icon name="speaker" size={17} />
            发音设置
          </button>
          <button
            type="button"
            className={`${styles.item} ${styles.danger}`}
            disabled={clearDisabled || recordingCount === 0}
            onClick={() => {
              setOpen(false)
              onClearRecordings()
            }}
          >
            <Icon name="trash" size={17} />
            <span>清除本歌全部录音</span>
            <span className={styles.count}>{recordingCount}</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
