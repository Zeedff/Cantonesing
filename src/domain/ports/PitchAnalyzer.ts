import type { PitchContour, RecordedClip } from '../model/audio'

export interface PitchAnalyzer {
  analyze(clip: RecordedClip): Promise<PitchContour>
}
