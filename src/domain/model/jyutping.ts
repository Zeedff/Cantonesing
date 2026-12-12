export type Tone = 1 | 2 | 3 | 4 | 5 | 6

export interface JyutpingSyllable {
  syllable: string
  tone: Tone | null
}

export type AnnotationSource = 'dictionary' | 'override' | 'unknown' | 'none'

export interface AnnotatedChar {
  char: string
  reading: string | null
  syllables: JyutpingSyllable[]
  source: AnnotationSource
}

export interface AnnotatedLine {
  text: string
  chars: AnnotatedChar[]
  plainJyutping: string
}
