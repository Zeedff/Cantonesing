import type { RecordedClip } from '../model/audio'
import type { PronunciationTarget } from '../model/pronunciation'

export interface PronunciationSource {
  readonly id: string
  synthesize(target: PronunciationTarget): Promise<RecordedClip>
}
