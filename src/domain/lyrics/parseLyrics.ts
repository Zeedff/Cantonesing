import { ValidationError } from '../model/errors'
import type { LyricLine } from '../model/song'
import type { IdGenerator } from '../ports/IdGenerator'

/**
 * Turns pasted plain text into lyric lines. One non-blank line becomes one
 * lyric line. Surrounding whitespace is trimmed; internal text is preserved.
 */
export function parseLyrics(raw: string, ids: IdGenerator): LyricLine[] {
  const withoutBom = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw
  const normalized = withoutBom.replace(/\r\n?/g, '\n')
  const texts = normalized
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  if (texts.length === 0) {
    throw new ValidationError('歌词不能为空')
  }

  return texts.map((text, index) => ({
    id: ids.newId(),
    index,
    text,
  }))
}
