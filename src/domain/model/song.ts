export type Id = string

export interface ReadingOverride {
  charIndex: number
  jyutping: string
}

export interface LyricLine {
  id: Id
  index: number
  text: string
  overrides?: ReadingOverride[]
}

export interface Song {
  id: Id
  title: string
  lyricsText: string
  lines: LyricLine[]
  createdAt: number
  updatedAt: number
}

export interface CreateSongInput {
  title: string
  lyricsText?: string
}
