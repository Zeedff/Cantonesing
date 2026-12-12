import type { AnnotatedChar, AnnotatedLine, JyutpingSyllable, Tone } from '../model/jyutping'
import type { ReadingOverride } from '../model/song'
import type { DictionaryReading } from '../ports/PronunciationDictionary'

const TONE_PATTERN = /([1-6])$/
const HAN_PATTERN = /\p{Script=Han}/u

export function splitReading(reading: string): JyutpingSyllable[] {
  const trimmed = reading.trim()
  if (!trimmed) return []

  return trimmed.split(/\s+/).map((syllable) => {
    const match = TONE_PATTERN.exec(syllable)
    const tone = match ? (Number(match[1]) as Tone) : null
    return { syllable, tone }
  })
}

export function annotateLine(
  text: string,
  readings: readonly DictionaryReading[],
  overrides: readonly ReadingOverride[] = [],
): AnnotatedLine {
  const overrideMap = new Map(overrides.map((override) => [override.charIndex, override.jyutping]))

  const chars = readings.map<AnnotatedChar>(({ char, reading }, index) => {
    const override = overrideMap.get(index)
    if (override) {
      return {
        char,
        reading: override,
        syllables: splitReading(override),
        source: 'override',
      }
    }

    if (!reading || !reading.trim()) {
      return {
        char,
        reading: null,
        syllables: [],
        source: HAN_PATTERN.test(char) ? 'unknown' : 'none',
      }
    }

    return {
      char,
      reading,
      syllables: splitReading(reading),
      source: 'dictionary',
    }
  })

  return {
    text,
    chars,
    plainJyutping: chars.flatMap((char) => char.syllables.map((syllable) => syllable.syllable)).join(' '),
  }
}
