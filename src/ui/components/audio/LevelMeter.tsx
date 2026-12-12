import styles from './LevelMeter.module.css'

const BARS = [1, 1.18, 0.86, 1.32, 0.95]

export function LevelMeter({ level }: { level: number }) {
  return (
    <span className={styles.meter} role="img" aria-label="麦克风输入电平">
      {BARS.map((factor, index) => (
        <span
          key={index}
          className={styles.bar}
          style={{ transform: `scaleY(${Math.max(0.12, Math.min(1, level * factor))})` }}
        />
      ))}
    </span>
  )
}
