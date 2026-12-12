import { DictionaryLoadError, type DictionaryReading, type PronunciationDictionary } from '@domain'

interface Converter {
  getJyutpingList(text: string): [string, string | null][]
}

export type ConverterLoader = () => Promise<Converter>

let pending: Promise<Converter> | null = null

export function loadToJyutping(): Promise<Converter> {
  pending ??= import('to-jyutping')
    .then((module) => {
      const candidate = module as { default?: Converter } & Converter
      const converter = candidate.default ?? candidate
      if (!converter || typeof converter.getJyutpingList !== 'function') {
        throw new Error('to-jyutping module did not expose getJyutpingList')
      }
      return converter
    })
    .catch((error: unknown) => {
      pending = null
      throw new DictionaryLoadError('粤拼词典加载失败，请重试。', { cause: error })
    })

  return pending
}

export class ToJyutpingDictionary implements PronunciationDictionary {
  private readonly loader: ConverterLoader

  constructor(loader: ConverterLoader = loadToJyutping) {
    this.loader = loader
  }

  async getReadings(text: string): Promise<readonly DictionaryReading[]> {
    try {
      const converter = await this.loader()
      return converter.getJyutpingList(text).map(([char, reading]) => ({ char, reading }))
    } catch (error) {
      if (error instanceof DictionaryLoadError) throw error
      throw new DictionaryLoadError('粤拼词典加载失败，请重试。', { cause: error })
    }
  }
}
