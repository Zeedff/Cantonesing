import type {
  PronunciationResult,
  PronunciationSource,
  PronunciationTarget,
  SpeechSettingsStore,
} from '@domain'

type LineTarget = Extract<PronunciationTarget, { kind: 'line' }>
type CharacterTarget = Extract<PronunciationTarget, { kind: 'character' }>

export interface PronunciationService {
  line(target: LineTarget): Promise<PronunciationResult>
  character(target: CharacterTarget): Promise<PronunciationResult>
  clearCache(): void
}

export interface PronunciationDeps {
  syllables: PronunciationSource
  natural?: PronunciationSource
  settings: SpeechSettingsStore
}

export function createPronunciationService({
  syllables,
  natural,
  settings,
}: PronunciationDeps): PronunciationService {
  const cache = new Map<string, Promise<PronunciationResult>>()

  function load(key: string, create: () => Promise<PronunciationResult>): Promise<PronunciationResult> {
    const existing = cache.get(key)
    if (existing) return existing

    const promise = create().catch((error: unknown) => {
      cache.delete(key)
      throw error
    })
    cache.set(key, promise)
    return promise
  }

  async function line(target: LineTarget): Promise<PronunciationResult> {
    const current = settings.load()
    const useNatural =
      Boolean(natural) &&
      current.preferNaturalLine &&
      current.azureKey.trim().length > 0 &&
      current.azureRegion.trim().length > 0

    if (!useNatural || !natural) {
      const key = `jyutnet:${target.text}:${target.syllables.join(' ')}`
      return load(key, async () => ({
        clip: await syllables.synthesize(target),
        sourceId: syllables.id,
      }))
    }

    const key = `natural:${current.azureVoiceId}:${current.azureRegion}:${target.text}`
    return load(key, async () => {
      try {
        return { clip: await natural.synthesize(target), sourceId: natural.id }
      } catch {
        return {
          clip: await syllables.synthesize(target),
          sourceId: syllables.id,
          fallbackNotice: '自然语音暂不可用，已使用离线逐字读音。',
        }
      }
    })
  }

  async function character(target: CharacterTarget): Promise<PronunciationResult> {
    const key = `jyutnet:char:${target.reading}`
    return load(key, async () => ({
      clip: await syllables.synthesize(target),
      sourceId: syllables.id,
    }))
  }

  return {
    line,
    character,
    clearCache: () => cache.clear(),
  }
}
