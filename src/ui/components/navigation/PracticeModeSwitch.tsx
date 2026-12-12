import { NavLink } from 'react-router-dom'
import styles from './PracticeModeSwitch.module.css'

export function PracticeModeSwitch({ songId }: { songId: string }) {
  const className = ({ isActive }: { isActive: boolean }) =>
    [styles.mode, isActive ? styles.active : ''].filter(Boolean).join(' ')

  return (
    <nav className={styles.switch} aria-label="练习模式">
      <NavLink to={`/songs/${songId}`} end className={className}>
        逐句跟读
      </NavLink>
      <NavLink to={`/songs/${songId}/reference`} end className={className}>
        原曲跟唱
      </NavLink>
    </nav>
  )
}
