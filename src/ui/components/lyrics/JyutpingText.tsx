import type { AnnotatedChar, AnnotatedLine, JyutpingSyllable } from '@domain'
import styles from './JyutpingText.module.css'

function toneClass(tone: JyutpingSyllable['tone']): string {
  return tone === null ? styles.toneNone : styles[`tone${tone}`]
}

function Syllable({ syllable, tone }: JyutpingSyllable) {
  const match = /^(.*?)([1-6])$/.exec(syllable)
  if (!match) return <>{syllable}</>

  return (
    <>
      {match[1]}
      <span className={toneClass(tone)}>{match[2]}</span>
    </>
  )
}

function Char({ char }: { char: AnnotatedChar }) {
  if (char.syllables.length > 0) {
    return (
      <ruby className={styles.ruby}>
        <span className={styles.hanzi}>{char.char}</span>
        <rt className={styles.reading}>
          {char.syllables.map((syllable, index) => (
            <span key={`${syllable.syllable}-${index}`}>
              {index > 0 ? <span className={styles.syllableGap} aria-hidden="true" /> : null}
              <Syllable {...syllable} />
            </span>
          ))}
        </rt>
        <rp>({char.reading})</rp>
      </ruby>
    )
  }

  if (char.source === 'unknown') {
    return (
      <ruby className={styles.ruby}>
        <span className={styles.hanzi}>{char.char}</span>
        <rt className={`${styles.reading} ${styles.unknown}`} title="词典暂无这个字的读音">
          ?
        </rt>
        <rp>(?)</rp>
      </ruby>
    )
  }

  return <span className={styles.plain}>{char.char}</span>
}

export function JyutpingText({ line, className }: { line: AnnotatedLine; className?: string }) {
  const label = line.plainJyutping ? `${line.text}（粤拼：${line.plainJyutping}）` : line.text

  return (
    <span className={[styles.text, className].filter(Boolean).join(' ')}>
      <span className="sr-only">{label}</span>
      <span aria-hidden="true">
        {line.chars.map((char, index) => (
          <Char key={`${char.char}-${index}`} char={char} />
        ))}
      </span>
    </span>
  )
}
