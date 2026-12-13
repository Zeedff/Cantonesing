import type { CreateSongInput } from '@domain'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { actionErrorMessage } from '../../lib/messages'
import styles from './CreateSongDialog.module.css'

export function CreateSongDialog({
  open,
  initialTitle = '',
  sampleLyrics = '',
  onClose,
  onSubmit,
}: {
  open: boolean
  initialTitle?: string
  sampleLyrics?: string
  onClose: () => void
  onSubmit: (input: CreateSongInput) => Promise<void>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [title, setTitle] = useState(initialTitle)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    const isOpen = dialog.hasAttribute('open')

    if (open && !isOpen) {
      if (typeof dialog.showModal === 'function') dialog.showModal()
      else dialog.setAttribute('open', '')
    }

    if (!open && isOpen) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
  }, [open])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!title.trim()) {
      setError('请填写歌曲标题。')
      return
    }

    setBusy(true)
    try {
      await onSubmit({ title, ...(sampleLyrics ? { lyricsText: sampleLyrics } : {}) })
    } catch (submitError) {
      setError(actionErrorMessage(submitError))
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onClose()
      }}
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            新建歌曲
          </h2>
          <p className={styles.hint}>
            先创建歌曲，歌词可以在逐句跟读页手动录入；导入原曲 LRC 时也会自动生成。
          </p>
        </header>

        <label className={styles.field}>
          <span className={styles.label}>歌曲标题</span>
          <input
            className={styles.input}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="例如：喜帖街"
            autoFocus
            maxLength={120}
          />
        </label>

        <p className={styles.meta}>录音和歌词只保存在本机浏览器。</p>

        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}

        <div className={styles.actions}>
          <button type="button" className={styles.cancel} onClick={onClose} disabled={busy}>
            取消
          </button>
          <button type="submit" className={styles.submit} disabled={busy}>
            {busy ? '创建中…' : '创建并开始学习'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
