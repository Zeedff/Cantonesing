export interface DictionaryReading {
  char: string
  reading: string | null
}

export interface PronunciationDictionary {
  getReadings(text: string): Promise<readonly DictionaryReading[]>
}
