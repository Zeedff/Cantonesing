import { describe, expect, it } from 'vitest'
import { ValidationError } from '../model/errors'
import type { IdGenerator } from '../ports/IdGenerator'
import { parseLyrics } from './parseLyrics'

function sequentialIds(): IdGenerator {
  let next = 0
  return { newId: () => `line-${++next}` }
}

describe('parseLyrics', () => {
  it('splits CRLF input, trims lines, and drops blank lines', () => {
    const lines = parseLyrics('第一句\r\n\r\n  第二句  \r\n', sequentialIds())

    expect(lines).toEqual([
      { id: 'line-1', index: 0, text: '第一句' },
      { id: 'line-2', index: 1, text: '第二句' },
    ])
  })

  it('preserves internal mixed-language content', () => {
    const lines = parseLyrics('  愛 (oi3) 100%  ', sequentialIds())

    expect(lines).toHaveLength(1)
    expect(lines[0].text).toBe('愛 (oi3) 100%')
  })

  it('strips a leading BOM', () => {
    const lines = parseLyrics('﻿第一句\n第二句', sequentialIds())

    expect(lines.map((line) => line.text)).toEqual(['第一句', '第二句'])
  })

  it('rejects empty or whitespace-only lyrics', () => {
    expect(() => parseLyrics(' \n \r\n ', sequentialIds())).toThrow(ValidationError)
  })

  it('keeps long lines intact', () => {
    const long = '字'.repeat(500)
    const lines = parseLyrics(long, sequentialIds())

    expect(lines[0].text).toBe(long)
  })
})
