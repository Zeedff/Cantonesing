import type { MouseEvent } from 'react'
import { NavLink } from 'react-router-dom'
import styles from './PracticeModeSwitch.module.css'

export function PracticeModeSwitch({ songId, disabled = false }: { songId: string; disabled?: boolean }) {
  const className = ({ isActive }: { isActive: boolean }) =>
    [styles.mode, isActive ? styles.active : '', disabled ? styles.disabled : '']
      .filter(Boolean)
      .join(' ')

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
        onClick={onNavigate}
      >
        原曲跟唱
      </NavLink>
    </nav>
  )
}
