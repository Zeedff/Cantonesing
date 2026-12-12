import styles from './ToneLegend.module.css'

const TONES = [
  { tone: 1, name: '高平', contour: '˥', example: '詩 si1' },
  { tone: 2, name: '高升', contour: '˧˥', example: '史 si2' },
  { tone: 3, name: '中平', contour: '˧', example: '試 si3' },
  { tone: 4, name: '低降', contour: '˨˩', example: '時 si4' },
  { tone: 5, name: '低升', contour: '˩˧', example: '市 si5' },
  { tone: 6, name: '低平', contour: '˨', example: '事 si6' },
] as const

export function ToneLegend() {
  return (
    <details className={styles.legend}>
      <summary className={styles.summary}>
        <span>六声调图例</span>
        <span className={styles.note}>数字为声调，颜色只作辅助</span>
      </summary>

      <div className={styles.grid}>
        {TONES.map((item) => (
          <div key={item.tone} className={styles.item}>
            <span className={`${styles.badge} ${styles[`tone${item.tone}`]}`}>{item.tone}</span>
            <span className={styles.name}>
              {item.name} <span className={styles.contour}>{item.contour}</span>
            </span>
            <span className={styles.example}>{item.example}</span>
          </div>
        ))}
      </div>

      <p className={styles.disclaimer}>标注为词典本调，不处理连读变调；未知字显示为“?”。</p>
    </details>
  )
}
