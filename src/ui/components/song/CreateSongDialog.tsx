import type { CreateSongInput } from '@domain'
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { actionErrorMessage } from '../../lib/messages'
import styles from './CreateSongDialog.module.css'

function countLines(text: string): number {
  return text
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean).length
}

export function CreateSongDialog({
  open,
  initialTitle = '',
  initialLyrics = '',
  onClose,
  onSubmit,
}: {
  open: boolean
  initialTitle?: string
  initialLyrics?: string
  onClose: () => void
  onSubmit: (input: CreateSongInput) => Promise<void>
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [title, setTitle] = useState(initialTitle)
  const [lyrics, setLyrics] = useState(initialLyrics)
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
    if (!lyrics.trim()) {
      setError('请粘贴歌词，一行一句。')
      return
    }

    setBusy(true)
    try {
      await onSubmit({ title, lyricsText: lyrics })
    } catch (submitError) {
      setError(actionErrorMessage(submitError))
      setBusy(false)
    }
  }

  const lineCount = countLines(lyrics)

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
          <p className={styles.eyebrow}>New song</p>
          <h2 id={titleId} className={styles.title}>
            新建歌曲
          </h2>
          <p className={styles.hint}>粘贴纯文本歌词，一行一句；空行会自动忽略。</p>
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

        <label className={styles.field}>
          <span className={styles.label}>歌词</span>
          <textarea
            className={styles.textarea}
            value={lyrics}
            onChange={(event) => setLyrics(event.target.value)}
            placeholder={'咁啱老世要求佢等陣要開會\n剩低嘅嘢我會搞掂㗎喇'}
            rows={9}
          />
        </label>

        <div className={styles.meta}>
          <span>共 {lineCount} 句</span>
          <span>录音只保存在本机浏览器</span>
        </div>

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
