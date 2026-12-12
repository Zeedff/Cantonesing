import styles from './App.module.css'

export default function App() {
  return (
    <main className={styles.shell}>
      <p className={styles.eyebrow}>Cantonese song practice</p>
      <h1 className={styles.title}>CantoneSing</h1>
      <p className={styles.lede}>
        环境已就绪。歌词导入、逐字粤拼与按句录音将在 M1–M6 逐步接入。
      </p>
      <span className={styles.badge}>M0 · foundation</span>
    </main>
  )
}
