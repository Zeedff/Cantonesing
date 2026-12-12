import { describe, expect, it } from 'vitest'
import type { DictionaryReading } from '../ports/PronunciationDictionary'
import { annotateLine, splitReading } from './annotate'

describe('splitReading', () => {
  it('extracts the trailing tone from a syllable', () => {
    expect(splitReading('neoi5')).toEqual([{ syllable: 'neoi5', tone: 5 }])
  })

  it('splits a multi-syllable reading and keeps tones', () => {
    expect(splitReading('cin1 ngaa5')).toEqual([
      { syllable: 'cin1', tone: 1 },
      { syllable: 'ngaa5', tone: 5 },
    ])
  })

  it('returns null tone when the reading has no tone digit', () => {
    expect(splitReading('m')).toEqual([{ syllable: 'm', tone: null }])
  })
})

describe('annotateLine', () => {
  const readings: DictionaryReading[] = [
    { char: '你', reading: 'nei5' },
    { char: '好', reading: 'hou2' },
    { char: '，', reading: null },
    { char: 'w', reading: null },
    { char: '1', reading: null },
    { char: '𠮷', reading: null },
  ]

  it('annotates Han characters and leaves punctuation, Latin, and digits unannotated', () => {
    const line = annotateLine('你好，w1𠮷', readings)

    expect(line.chars.map((char) => char.source)).toEqual([
      'dictionary',
      'dictionary',
      'none',
      'none',
      'none',
      'unknown',
    ])
    expect(line.chars[0].syllables).toEqual([{ syllable: 'nei5', tone: 5 }])
    expect(line.plainJyutping).toBe('nei5 hou2')
  })

  it('supports multi-syllable readings for one character', () => {
    const line = annotateLine('瓩', [{ char: '瓩', reading: 'cin1 ngaa5' }])

    expect(line.chars[0].syllables.map((syllable) => syllable.tone)).toEqual([1, 5])
  })

  it('applies a per-line override by code-point index', () => {
    const line = annotateLine('你好', readings.slice(0, 2), [{ charIndex: 0, jyutping: 'nei6' }])

    expect(line.chars[0]).toMatchObject({
      reading: 'nei6',
      source: 'override',
      syllables: [{ syllable: 'nei6', tone: 6 }],
    })
  })
})
