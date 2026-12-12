import type { AnnotatedChar, AnnotatedLine, JyutpingSyllable } from '@domain'
import { useRef, useState, type KeyboardEvent } from 'react'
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

function CharVisual({ char }: { char: AnnotatedChar }) {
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

export interface JyutpingTextProps {
  line: AnnotatedLine
  className?: string
  onPlayChar?: (charIndex: number, char: AnnotatedChar) => void
  activeCharIndex?: number | null
  loadingCharIndex?: number | null
  disabled?: boolean
  groupLabel?: string
}

export function JyutpingText({
  line,
  className,
  onPlayChar,
  activeCharIndex = null,
  loadingCharIndex = null,
  disabled = false,
  groupLabel,
}: JyutpingTextProps) {
  const [focusCharIndex, setFocusCharIndex] = useState(() => {
    const first = line.chars.findIndex((char) => char.syllables.length > 0)
    return first
  })
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([])
  const label = line.plainJyutping ? `${line.text}（粤拼：${line.plainJyutping}）` : line.text
  const playable = line.chars
    .map((char, index) => ({ char, index }))
    .filter(({ char }) => char.syllables.length > 0)

  function moveFocus(offset: number) {
    if (playable.length === 0) return
    const current = playable.findIndex(({ index }) => index === focusCharIndex)
    const next = (current + offset + playable.length) % playable.length
    setFocusCharIndex(playable[next].index)
    buttonRefs.current[playable[next].index]?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      moveFocus(1)
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      moveFocus(-1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setFocusCharIndex(playable[0]?.index ?? -1)
      buttonRefs.current[playable[0]?.index]?.focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      const last = playable.length - 1
      setFocusCharIndex(playable[last]?.index ?? -1)
      buttonRefs.current[playable[last]?.index]?.focus()
    }
  }

  if (!onPlayChar) {
    return (
      <span className={[styles.text, className].filter(Boolean).join(' ')}>
        <span className="sr-only">{label}</span>
        <span aria-hidden="true">
          {line.chars.map((char, index) => (
            <CharVisual key={`${char.char}-${index}`} char={char} />
          ))}
        </span>
      </span>
    )
  }

  const rovingFocusIndex = playable.some(({ index }) => index === focusCharIndex)
    ? focusCharIndex
    : (playable[0]?.index ?? -1)

  return (
    <span
      className={[styles.text, styles.interactive, className].filter(Boolean).join(' ')}
      role="group"
      aria-label={groupLabel ?? '歌词逐字发音'}
    >
      {line.chars.map((char, index) => {
        if (char.syllables.length === 0) {
          return <CharVisual key={`${char.char}-${index}`} char={char} />
        }

        const isActive = activeCharIndex === index
        const isLoading = loadingCharIndex === index
        const isRoving = rovingFocusIndex === index

        return (
          <button
            key={`${char.char}-${index}`}
            ref={(element) => {
              buttonRefs.current[index] = element
            }}
            type="button"
            className={[
              styles.charButton,
              isActive ? styles.charActive : '',
              isLoading ? styles.charLoading : '',
            ]
              .filter(Boolean)
              .join(' ')}
            tabIndex={isRoving ? 0 : -1}
            disabled={disabled}
            aria-label={`播放「${char.char}」的读音 ${char.reading}`}
            aria-pressed={isActive}
            title={`点击播放「${char.char}」的读音`}
            onClick={() => {
              setFocusCharIndex(index)
              onPlayChar(index, char)
            }}
            onFocus={() => setFocusCharIndex(index)}
            onKeyDown={handleKeyDown}
          >
            <CharVisual char={char} />
          </button>
        )
      })}
    </span>
  )
}
