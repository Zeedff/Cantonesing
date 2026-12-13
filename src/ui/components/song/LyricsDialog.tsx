import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { actionErrorMessage } from '../../lib/messages'
import styles from './LyricsDialog.module.css'

export function LyricsDialog({
  initialLyrics,
  hasRecordings,
  onClose,
  onSubmit,
}: {
  initialLyrics: string
  hasRecordings: boolean
  onClose: () => void
  onSubmit: (lyricsText: string) => Promise<void>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [lyrics, setLyrics] = useState(initialLyrics)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    if (!lyrics.trim()) {
      setError('歌词不能为空。')
      return
    }

    setBusy(true)
    try {
      await onSubmit(lyrics)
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
            {initialLyrics.trim() ? '编辑歌词' : '录入歌词'}
          </h2>
          <p className={styles.hint}>一行一句，空行会自动忽略。</p>
        </header>

        <label className={styles.field}>
          <span className={styles.label}>歌词</span>
          <textarea
            className={styles.textarea}
            value={lyrics}
            onChange={(event) => setLyrics(event.target.value)}
            placeholder={'咁啱老世要求佢等陣要開會\n剩低嘅嘢我會搞掂㗎喇'}
            rows={10}
            autoFocus
          />
        </label>

        {hasRecordings ? (
          <p className={styles.warning} role="note">
            这首歌已有录音。修改歌词会重新生成歌词行，旧的逐句录音可能不再对应到新歌词。
          </p>
        ) : null}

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
            {busy ? '保存中…' : '保存歌词'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
