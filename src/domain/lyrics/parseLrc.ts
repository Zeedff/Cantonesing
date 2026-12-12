export interface ParsedLrcLine {
  startMs: number
  text: string
}

export interface ParsedLrc {
  offsetMs: number
  lines: ParsedLrcLine[]
}

const TIMESTAMP = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g
const ENHANCED_TAG = /<\d{1,3}:\d{1,2}(?:[.:]\d{1,3})?>/g
const OFFSET = /^\s*\[offset:\s*([+-]?\d+)\s*\]\s*$/i

function fractionMs(fraction: string | undefined): number {
  if (!fraction) return 0
  return Number(fraction.padEnd(3, '0').slice(0, 3))
}

/** Parses standard LRC. A positive [offset] shifts lyrics earlier (subtracts ms). */
export function parseLrc(raw: string): ParsedLrc {
  const text = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const sourceLines = text.split('\n')
  let offsetMs = 0

  for (const line of sourceLines) {
    const offsetMatch = OFFSET.exec(line)
    if (offsetMatch) offsetMs = Number(offsetMatch[1])
  }

  const lines: ParsedLrcLine[] = []

  for (const source of sourceLines) {
    if (OFFSET.test(source)) continue
    TIMESTAMP.lastIndex = 0
    const stamps: number[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = TIMESTAMP.exec(source)) !== null) {
      const minutes = Number(match[1])
      const seconds = Number(match[2])
      const ms = fractionMs(match[3])
      stamps.push(Math.max(0, minutes * 60_000 + seconds * 1000 + ms - offsetMs))
      lastIndex = TIMESTAMP.lastIndex
    }

    if (stamps.length === 0) continue

    const lyricText = source.slice(lastIndex).replace(ENHANCED_TAG, '').trim()
    if (!lyricText) continue

    for (const startMs of stamps) lines.push({ startMs, text: lyricText })
  }

  lines.sort((a, b) => a.startMs - b.startMs)
  return { offsetMs, lines }
}
