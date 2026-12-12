import { describe, expect, it } from 'vitest'
import { DictionaryLoadError } from '@domain'
import { ToJyutpingDictionary, type ConverterLoader } from './ToJyutpingDictionary'

const dictionary = new ToJyutpingDictionary()

async function readingsFor(text: string): Promise<Array<string | null>> {
  return (await dictionary.getReadings(text)).map((entry) => entry.reading)
}

describe('ToJyutpingDictionary', () => {
  it('uses word context for polyphonic characters', async () => {
    await expect(readingsFor('銀行')).resolves.toEqual(['ngan4', 'hong4'])
    await expect(readingsFor('行走')).resolves.toEqual(['hang4', 'zau2'])
    await expect(readingsFor('長大')).resolves.toEqual(['zoeng2', 'daai6'])
    await expect(readingsFor('長短')).resolves.toEqual(['coeng4', 'dyun2'])
    await expect(readingsFor('音樂')).resolves.toEqual(['jam1', 'ngok6'])
    await expect(readingsFor('快樂')).resolves.toEqual(['faai3', 'lok6'])
    await expect(readingsFor('重新')).resolves.toEqual(['cung4', 'san1'])
    await expect(readingsFor('重量')).resolves.toEqual(['cung5', 'loeng6'])
    await expect(readingsFor('愛好')).resolves.toEqual(['oi3', 'hou3'])
    await expect(readingsFor('睡覺')).resolves.toEqual(['seoi6', 'gaau3'])
  })

  it('leaves punctuation, Latin letters, spaces, and digits unannotated', async () => {
    await expect(readingsFor('你好，world 123')).resolves.toEqual([
      'nei5',
      'hou2',
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
      null,
    ])
  })

  it('preserves multi-syllable readings and unknown characters', async () => {
    await expect(readingsFor('瓩')).resolves.toEqual(['cin1 ngaa5'])
    await expect(readingsFor('𠮷')).resolves.toEqual([null])
  })

  it('wraps loader failures and allows a retry', async () => {
    let attempts = 0
    const loader: ConverterLoader = async () => {
      attempts += 1
      if (attempts === 1) throw new Error('chunk failed')
      return { getJyutpingList: () => [['你', 'nei5']] }
    }

    const retrying = new ToJyutpingDictionary(loader)

    await expect(retrying.getReadings('你')).rejects.toBeInstanceOf(DictionaryLoadError)
    await expect(retrying.getReadings('你')).resolves.toEqual([{ char: '你', reading: 'nei5' }])
    expect(attempts).toBe(2)
  })
})
