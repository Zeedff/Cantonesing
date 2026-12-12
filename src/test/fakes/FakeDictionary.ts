import type { DictionaryReading, PronunciationDictionary } from '@domain'

export class FakeDictionary implements PronunciationDictionary {
  private readonly readings = new Map<string, readonly DictionaryReading[]>()

  set(text: string, readings: readonly DictionaryReading[]): this {
    this.readings.set(text, readings)
    return this
  }

  async getReadings(text: string): Promise<readonly DictionaryReading[]> {
    return this.readings.get(text) ?? [...text].map((char) => ({ char, reading: null }))
  }
}
