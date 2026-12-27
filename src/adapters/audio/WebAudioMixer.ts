import type { RecordedClip } from '@domain'
import { encodeCenteredVocal } from './wav'

// One lazy context for iOS playback. Media elements own timing, seeks and replay.
export class WebAudioMixer {
  private context?: AudioContext

  connect(vocal: HTMLAudioElement, backing?: HTMLAudioElement | null) {
    if (!this.context || this.context.state === 'closed') this.context = new AudioContext()
    const context = this.context
    const nodes: AudioNode[] = []
    let stopped = false
    const disconnect = () => {
      stopped = true
      for (const node of nodes) node.disconnect()
    }

    // Some containers play in a media element but cannot be decoded by Web Audio.
    function connectFallback() {
      const voice = context.createMediaElementSource(vocal)
      nodes.push(voice)
      const mono = context.createGain()
      nodes.push(mono)
      mono.channelCount = 1
      mono.channelCountMode = 'explicit'
      mono.channelInterpretation = 'speakers'
      const stereo = context.createChannelMerger(2)
      nodes.push(stereo)
      voice.connect(mono)
      mono.connect(stereo, 0, 0)
      mono.connect(stereo, 0, 1)
      stereo.connect(context.destination)
    }

    let level: GainNode | undefined
    return {
      disconnect,
      resume: () => context.state === 'running' ? Promise.resolve() : context.resume(),
      async prepare(clip: RecordedClip): Promise<Blob | null> {
        let blob: Blob
        try {
          // decodeAudioData may detach its input. Only pass it a disposable copy.
          const decoded = await context.decodeAudioData(clip.bytes.slice(0))
          if (stopped) return null
          blob = new Blob([encodeCenteredVocal(decoded)], { type: 'audio/wav' })
        } catch {
          if (stopped) return null
          connectFallback()
          blob = new Blob([clip.bytes], { type: clip.mimeType })
        }
        if (backing) {
          const music = context.createMediaElementSource(backing)
          nodes.push(music)
          level = context.createGain()
          nodes.push(level)
          music.connect(level)
          level.connect(context.destination)
        }
        return blob
      },
      setBackingVolume(volume: number) {
        if (level) level.gain.value = volume
      },
    }
  }
}

export type PlaybackMix = ReturnType<WebAudioMixer['connect']>
