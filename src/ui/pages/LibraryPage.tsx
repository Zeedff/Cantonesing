import type { SongSummary } from '@application'
import type { CreateSongInput } from '@domain'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreateSongDialog } from '../components/song/CreateSongDialog'
import { SongCard } from '../components/song/SongCard'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { EmptyState } from '../components/ui/EmptyState'
import { ErrorBanner } from '../components/ui/ErrorBanner'
import { Icon } from '../components/ui/Icon'
import { APP_VERSION, AUTHOR_EMAIL, GITHUB_REPO_URL, PRIVACY_POLICY_URL } from '../lib/appInfo'
import { actionErrorMessage } from '../lib/messages'
import { SAMPLE_LYRICS, SAMPLE_SONG_TITLE } from '../lib/sample'
import { useServices } from '../providers/useServices'
import { clearWorkspaceCache } from '../state/workspaceCache'
import styles from './LibraryPage.module.css'

type LoadStatus = 'loading' | 'ready' | 'error'

export function LibraryPage() {
  const services = useServices()
  const navigate = useNavigate()

  const [songs, setSongs] = useState<SongSummary[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [createOpen, setCreateOpen] = useState(false)
  const [sampleLyrics, setSampleLyrics] = useState('')
  const [initialTitle, setInitialTitle] = useState('')

  const [deleteTarget, setDeleteTarget] = useState<SongSummary | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    services
      .listSongSummaries()
      .then((nextSongs) => {
        if (cancelled) return
        setSongs(nextSongs)
        setStatus('ready')
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setLoadError(actionErrorMessage(error))
        setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [services, reloadKey])

  function reload() {
    setStatus('loading')
    setLoadError(null)
    setReloadKey((key) => key + 1)
  }

  function openBlankDialog() {
    setInitialTitle('')
    setSampleLyrics('')
    setCreateOpen(true)
  }

  function openSampleDialog() {
    setInitialTitle(SAMPLE_SONG_TITLE)
    setSampleLyrics(SAMPLE_LYRICS)
    setCreateOpen(true)
  }

  async function handleCreate(input: CreateSongInput) {
    const song = await services.createSong(input)
    setCreateOpen(false)
    navigate(`/songs/${song.id}`)
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    setActionError(null)
    try {
      await services.deleteSong(deleteTarget.id)
      clearWorkspaceCache(deleteTarget.id)
      setDeleteTarget(null)
      reload()
    } catch (error) {
      setActionError(actionErrorMessage(error))
    } finally {
      setDeleting(false)
    }
  }

  const hasSongs = status === 'ready' && songs.length > 0

  return (
    <div className={styles.page}>
      <header className={`${styles.hero} ${hasSongs ? styles.heroCompact : ''}`.trim()}>
        <div className={styles.heroTop}>
          <div className={styles.brand}>
            <span className={styles.brandMark} aria-hidden="true">
              <Icon name="record" size={22} />
            </span>
            <span className={styles.brandName}>CantoneSing</span>
          </div>
          {hasSongs ? (
            <button type="button" className={styles.newButton} onClick={openBlankDialog}>
              <Icon name="plus" size={18} />
              新建歌曲
            </button>
          ) : null}
        </div>

        {!hasSongs ? (
          <div className={styles.heroCopy}>
            <h1 className={styles.headline}>
              把喜欢的粤语歌，
              <br />
              一句一句唱准。
            </h1>
            <p className={styles.lede}>
              先建歌，再录入歌词或导入原曲 LRC；逐字看粤拼，录下自己的发音再回放。所有数据只留在这台设备的浏览器里。
            </p>
          </div>
        ) : null}
      </header>

      <main className={styles.main}>
        {actionError ? (
          <ErrorBanner message={actionError} onDismiss={() => setActionError(null)} />
        ) : null}

        {status === 'loading' ? (
          <div className={styles.loading} aria-label="正在加载歌曲">
            <span />
            <span />
            <span />
          </div>
        ) : null}

        {status === 'error' ? (
          <ErrorBanner message={loadError ?? '歌曲库加载失败。'} onRetry={reload} />
        ) : null}

        {status === 'ready' && songs.length === 0 ? (
          <EmptyState
            title="还没有歌曲"
            description="先填歌名，歌词稍后再加。也可以用示例歌词试唱。"
            action={
              <div className={styles.emptyActions}>
                <button type="button" className={styles.primaryAction} onClick={openBlankDialog}>
                  <Icon name="plus" size={18} />
                  新建歌曲
                </button>
                <button type="button" className={styles.secondaryAction} onClick={openSampleDialog}>
                  使用示例歌词
                </button>
              </div>
            }
          />
        ) : null}

        {status === 'ready' && songs.length > 0 ? (
          <section aria-labelledby="library-title" className={styles.library}>
            <div className={styles.libraryHeader}>
              <h2 id="library-title" className={styles.libraryTitle}>
                歌曲库
              </h2>
              <span className={styles.count}>{songs.length} 首</span>
            </div>
            <div className={styles.list}>
              {songs.map((song) => (
                <SongCard key={song.id} song={song} onDelete={setDeleteTarget} />
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <footer className={styles.footer}>
        <p className={styles.contact} lang="en">
          <span>Author: <strong>Zeed</strong></span>
          <span>
            Email:{' '}
            <a className={styles.email} href={`mailto:${AUTHOR_EMAIL}`}>
              {AUTHOR_EMAIL}
            </a>
          </span>
        </p>
        <details className={styles.about}>
          <summary>
            <span>CantoneSing {APP_VERSION}</span>
            <span className={styles.aboutLabel}>
              关于与隐私
              <Icon name="chevron" size={14} />
            </span>
          </summary>
          <p>录音只保存在本机，不会上传。</p>
          <p className={styles.credit}>
            粤拼 · <span>CanCLID ToJyutping</span> · <span>Rime-Cantonese</span>
          </p>
          <p className={styles.links}>
            <span>MIT 许可</span>
            <a href={GITHUB_REPO_URL} target="_blank" rel="noreferrer">
              源码
            </a>
            <a href={PRIVACY_POLICY_URL} target="_blank" rel="noreferrer">
              隐私
            </a>
          </p>
        </details>
      </footer>

      {createOpen ? (
        <CreateSongDialog
          open
          initialTitle={initialTitle}
          sampleLyrics={sampleLyrics}
          onClose={() => setCreateOpen(false)}
          onSubmit={handleCreate}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`删除「${deleteTarget?.title ?? ''}」？`}
        description="这会同时删除这首歌的所有录音，且无法恢复。"
        confirmLabel="删除歌曲"
        danger
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          void handleDelete()
        }}
      />
    </div>
  )
}
