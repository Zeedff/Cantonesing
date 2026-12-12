import { describe, expect, it } from 'vitest'
import { DEFAULT_SPEECH_SETTINGS } from '@domain'
import { FakePronunciationSource, FakeSpeechSettingsStore } from '../../test/fakes/FakePronunciation'
import { createPronunciationService } from './getPronunciation'

const lineTarget = { kind: 'line' as const, text: '銀行', syllables: ['ngan4', 'hong4'] }
const charTarget = { kind: 'character' as const, char: '銀', reading: 'ngan4' }

function setup() {
  const syllables = new FakePronunciationSource('jyutnet-test')
  const natural = new FakePronunciationSource('azure-test')
  const settings = new FakeSpeechSettingsStore()
  const service = createPronunciationService({ syllables, natural, settings })
  return { syllables, natural, settings, service }
}

describe('pronunciation service', () => {
  it('uses the offline syllable source for single characters', async () => {
    const { syllables, natural, service } = setup()

    const result = await service.character(charTarget)

    expect(result.sourceId).toBe('jyutnet-test')
    expect(result.clip).toBe(syllables.clip)
    expect(natural.targets).toHaveLength(0)
  })

  it('uses the offline source for a line when Azure is not configured', async () => {
    const { syllables, natural, service } = setup()

    const result = await service.line(lineTarget)

    expect(result.sourceId).toBe('jyutnet-test')
    expect(result.fallbackNotice).toBeUndefined()
    expect(syllables.targets.at(-1)).toEqual(lineTarget)
    expect(natural.targets).toHaveLength(0)
  })

  it('prefers Azure for lines when configured, with in-memory dedupe', async () => {
    const { natural, settings, service } = setup()
    settings.save({
      ...DEFAULT_SPEECH_SETTINGS,
      azureKey: 'test-key',
      azureRegion: 'eastasia',
    })

    const first = await service.line(lineTarget)
    const second = await service.line(lineTarget)

    expect(first.sourceId).toBe('azure-test')
    expect(second).toBe(first)
    expect(natural.targets).toHaveLength(1)
  })

  it('falls back to the offline source when Azure fails', async () => {
    const { syllables, natural, settings, service } = setup()
    settings.save({
      ...DEFAULT_SPEECH_SETTINGS,
      azureKey: 'test-key',
      azureRegion: 'eastasia',
    })
    natural.failWith = new Error('offline')

    const result = await service.line(lineTarget)

    expect(result.sourceId).toBe('jyutnet-test')
    expect(result.clip).toBe(syllables.clip)
    expect(result.fallbackNotice).toContain('自然语音暂不可用')
  })

  it('clears cached clips', async () => {
    const { natural, settings, service } = setup()
    settings.save({
      ...DEFAULT_SPEECH_SETTINGS,
      azureKey: 'test-key',
      azureRegion: 'eastasia',
    })

    await service.line(lineTarget)
    service.clearCache()
    await service.line(lineTarget)

    expect(natural.targets).toHaveLength(2)
  })
})
