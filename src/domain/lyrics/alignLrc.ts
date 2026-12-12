import type { LineTiming } from '../model/referenceTrack'
import type { LyricLine } from '../model/song'
import type { ParsedLrcLine } from './parseLrc'

export interface LrcAlignment {
  timings: LineTiming[]
  unmatchedLrcCount: number
  unmatchedSongCount: number
}

function normalize(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[\p{P}\p{S}]/gu, '')
}

export function alignLrcToLyricLines(
  lyricLines: readonly LyricLine[],
  lrcLines: readonly ParsedLrcLine[],
): LrcAlignment {
  const timings: LineTiming[] = []
  let cursor = 0

  for (const lrcLine of lrcLines) {
    const target = normalize(lrcLine.text)
    let matchIndex = -1
    for (let index = cursor; index < lyricLines.length; index += 1) {
      if (normalize(lyricLines[index].text) === target) {
        matchIndex = index
        break
      }
    }

    if (matchIndex === -1) continue
    timings.push({ lineId: lyricLines[matchIndex].id, startMs: lrcLine.startMs, endMs: null })
    cursor = matchIndex + 1
  }

  // If nothing matched but both sides have the same line count, fall back to
  // ordinal alignment rather than showing no timeline at all.
  if (timings.length === 0 && lrcLines.length === lyricLines.length && lrcLines.length > 0) {
    for (let index = 0; index < lrcLines.length; index += 1) {
      timings.push({
        lineId: lyricLines[index].id,
        startMs: lrcLines[index].startMs,
        endMs: null,
      })
    }
  }

  timings.sort((a, b) => a.startMs - b.startMs)
  for (let index = 0; index < timings.length - 1; index += 1) {
    timings[index].endMs = timings[index + 1].startMs
  }

  return {
    timings,
    unmatchedLrcCount: Math.max(0, lrcLines.length - timings.length),
    unmatchedSongCount: Math.max(0, lyricLines.length - timings.length),
  }
}

export function activeLineIdAt(timings: readonly LineTiming[], timeMs: number): string | null {
  let active: string | null = null
  for (const timing of timings) {
    if (timing.startMs <= timeMs) active = timing.lineId
    else break
  }
  return active
}
