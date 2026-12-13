import type { ReferenceTrack } from '@domain'
import { useCallback, useState, type CSSProperties } from 'react'
import { Outlet, useLocation, useParams } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import type { SongWorkspaceContextValue } from '../hooks/useSongWorkspace'
import { useReferencePlayback } from '../hooks/useReferencePlayback'
import { formatDuration } from '../lib/messages'
import { useServices } from '../providers/useServices'
import { getCachedReferenceTrack } from '../state/workspaceCache'
import styles from './SongWorkspaceLayout.module.css'

interface MiniStyle extends CSSProperties {
  '--workspace-mini-height'?: string
}

export function SongWorkspaceLayout() {
  const services = useServices()
  const { songId } = useParams<{ songId: string }>()
  const location = useLocation()

  const [track, setTrack] = useState<ReferenceTrack | null>(() =>
    songId ? getCachedReferenceTrack(songId).track : null,
  )

  const playback = useReferencePlayback(services.referencePlayback, track)
  const stopReference = useCallback(() => playback.stop(), [playback])

  const isReference = location.pathname.endsWith('/reference')
  const showMini =
    !isReference &&
    track !== null &&
    (playback.state === 'loading' ||
      playback.state === 'playing' ||
      playback.state === 'paused')

  const style: MiniStyle = {
    '--workspace-mini-height': showMini ? '68px' : '0px',
  }

  const context: SongWorkspaceContextValue = {
    referencePlayback: playback,
    track,
    setTrack,
    stopReference,
  }

  return (
    <div className={styles.workspace} style={style}>
      <Outlet context={context} />

      {showMini ? (
        <div className={styles.mini} role="group" aria-label="原曲后台播放">
          <div className={styles.miniInner}>
            <button
              type="button"
              className={styles.miniButton}
              aria-label={playback.isPlaying ? '暂停原曲' : '继续播放原曲'}
              disabled={playback.state === 'loading'}
              onClick={() => {
                void playback.toggle()
              }}
            >
              <Icon name={playback.isPlaying ? 'pause' : 'play'} size={20} />
            </button>

            <div className={styles.miniText}>
              <span className={styles.miniTitle}>原曲</span>
              <span className={styles.miniTime}>
                {formatDuration(playback.currentTimeMs)}
                <span aria-hidden="true"> / </span>
                {playback.durationMs ? formatDuration(playback.durationMs) : '--:--'}
              </span>
            </div>

            <button
              type="button"
              className={styles.miniClose}
              aria-label="停止原曲"
              onClick={playback.stop}
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
