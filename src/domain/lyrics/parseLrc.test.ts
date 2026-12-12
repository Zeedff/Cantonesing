import { describe, expect, it } from 'vitest'
import { parseLrc } from './parseLrc'

describe('parseLrc', () => {
  it('parses timestamps, fractions, CRLF, BOM, and multiple tags per line', () => {
    const parsed = parseLrc('﻿[00:01.5]第一句\r\n[00:03.050][00:05.5]第二句\r\n')

    expect(parsed.lines).toEqual([
      { startMs: 1500, text: '第一句' },
      { startMs: 3050, text: '第二句' },
      { startMs: 5500, text: '第二句' },
    ])
  })

  it('applies offset so positive values shift lyrics earlier', () => {
    const parsed = parseLrc('[offset:+500]\n[00:02.00]第一句')
    expect(parsed.offsetMs).toBe(500)
    expect(parsed.lines[0].startMs).toBe(1500)
  })

  it('strips enhanced word tags and ignores metadata lines', () => {
    const parsed = parseLrc('[ar:歌手]\n[00:01.00]<00:01.00>你<00:01.20>好')
    expect(parsed.lines).toEqual([{ startMs: 1000, text: '你好' }])
  })

  it('sorts out-of-order timestamps and ignores lines without text', () => {
    const parsed = parseLrc('[00:03]第三句\n[00:01]第一句\n[00:02]')
    expect(parsed.lines.map((line) => line.text)).toEqual(['第一句', '第三句'])
  })
})
