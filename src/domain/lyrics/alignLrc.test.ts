import { describe, expect, it } from 'vitest'
import type { LyricLine } from '../model/song'
import { activeLineIdAt, alignLrcToLyricLines } from './alignLrc'

const lines: LyricLine[] = [
  { id: 'l1', index: 0, text: '第一句' },
  { id: 'l2', index: 1, text: '第二句' },
  { id: 'l3', index: 2, text: '第一句' },
]

describe('alignLrcToLyricLines', () => {
  it('matches by normalized text and consumes duplicate lyrics in order', () => {
    const result = alignLrcToLyricLines(lines, [
      { startMs: 1000, text: '第一句，' },
      { startMs: 2000, text: '第二句' },
      { startMs: 3000, text: '第一句' },
    ])

    expect(result.timings).toEqual([
      { lineId: 'l1', startMs: 1000, endMs: 2000 },
      { lineId: 'l2', startMs: 2000, endMs: 3000 },
      { lineId: 'l3', startMs: 3000, endMs: null },
    ])
    expect(result.unmatchedLrcCount).toBe(0)
  })

  it('keeps unmatched LRC lines out and reports counts', () => {
    const result = alignLrcToLyricLines(lines, [
      { startMs: 1000, text: '翻译行' },
      { startMs: 2000, text: '第二句' },
    ])

    expect(result.timings).toEqual([{ lineId: 'l2', startMs: 2000, endMs: null }])
    expect(result.unmatchedLrcCount).toBe(1)
    expect(result.unmatchedSongCount).toBe(2)
  })

  it('falls back to ordinal alignment when nothing matches but counts match', () => {
    const result = alignLrcToLyricLines(lines, [
      { startMs: 1000, text: 'A' },
      { startMs: 2000, text: 'B' },
      { startMs: 3000, text: 'C' },
    ])

    expect(result.timings.map((timing) => timing.lineId)).toEqual(['l1', 'l2', 'l3'])
  })
})

describe('activeLineIdAt', () => {
  const timings = [
    { lineId: 'l1', startMs: 1000, endMs: 2000 },
    { lineId: 'l2', startMs: 2000, endMs: null },
  ]

  it('selects boundaries, gaps, and after-last behavior', () => {
    expect(activeLineIdAt(timings, 0)).toBeNull()
    expect(activeLineIdAt(timings, 999)).toBeNull()
    expect(activeLineIdAt(timings, 1000)).toBe('l1')
    expect(activeLineIdAt(timings, 1999)).toBe('l1')
    expect(activeLineIdAt(timings, 2000)).toBe('l2')
    expect(activeLineIdAt(timings, 99_999)).toBe('l2')
  })
})
