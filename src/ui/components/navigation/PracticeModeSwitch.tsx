import type { MouseEvent } from 'react'
import { NavLink } from 'react-router-dom'
import styles from './PracticeModeSwitch.module.css'

export interface WorkspaceNavigationState {
  songTitle: string
  recordedLineCount: number
  totalLineCount: number
  recordingCount: number
}

export function PracticeModeSwitch({
  songId,
  songTitle,
  recordedLineCount = 0,
  totalLineCount = 0,
  recordingCount = 0,
  disabled = false,
}: {
  songId: string
  songTitle: string
  recordedLineCount?: number
  totalLineCount?: number
  recordingCount?: number
  disabled?: boolean
}) {
  const className = ({ isActive }: { isActive: boolean }) =>
    [styles.mode, isActive ? styles.active : '', disabled ? styles.disabled : '']
      .filter(Boolean)
      .join(' ')

  const navigationState: WorkspaceNavigationState = {
    songTitle,
    recordedLineCount,
    totalLineCount,
    recordingCount,
  }

  const onNavigate = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) event.preventDefault()
  }

  return (
    <nav className={styles.switch} aria-label="练习模式">
      <NavLink
        to={`/songs/${songId}`}
        end
        className={className}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        title={disabled ? '录音中不能切换模式' : undefined}
        state={navigationState}
        onClick={onNavigate}
      >
        逐句跟读
      </NavLink>
      <NavLink
        to={`/songs/${songId}/reference`}
        end
        className={className}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : undefined}
        title={disabled ? '录音中不能切换模式' : undefined}
        state={navigationState}
        onClick={onNavigate}
      >
        原曲跟唱
      </NavLink>
    </nav>
  )
}
