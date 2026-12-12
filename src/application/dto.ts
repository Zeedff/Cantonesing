import type { AnnotatedLine, Id, LyricLine, Recording, Song } from '@domain'

export interface StudyLine {
  line: LyricLine
  annotation: AnnotatedLine
}

export interface StudyView {
  song: Song
  lines: StudyLine[]
  recordings: Recording[]
  recordedLineCount: number
  totalLineCount: number
  hasReferenceTrack: boolean
}

export interface SongSummary {
  id: Id
  title: string
  lineCount: number
  recordedLineCount: number
  updatedAt: number
}
