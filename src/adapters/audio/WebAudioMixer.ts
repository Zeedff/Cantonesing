import type { RecordedClip } from '@domain'
import { followVocal, requestPlaybackRoute } from './BufferedBacking'
import { encodeCenteredVocal } from './wav'

// One lazy context for iOS playback. Media elements own timing, seeks and replay.
export class WebAudioMixer {
  private context?: AudioContext

  private readonly references = new WeakMap<ArrayBuffer, Promise<AudioBuffer>>()

  private decodeReference(context: AudioContext, bytes: ArrayBuffer) {
    const cached = this.references.get(bytes)
    if (cached) return cached
    const pending = context.decodeAudioData(bytes.slice(0)).catch((error) => {
      this.references.delete(bytes)
      throw error
    })
    this.references.set(bytes, pending)
    return pending
  }

  connect(
    vocal: HTMLAudioElement,
    backing?: HTMLAudioElement | null,
    reference?: RecordedClip,
    offsetSeconds = 0,
  ) {
    if (!this.context || this.context.state === 'closed') this.context = new AudioContext()
    const context = this.context
    const nodes: AudioNode[] = []
    const restoreRoute = requestPlaybackRoute()
    const decodeReference = reference ? () => this.decodeReference(context, reference.bytes) : null
    let stopFollowing: (() => void) | undefined
    let stopped = false
    const disconnect = () => {
      stopped = true
      stopFollowing?.()
      restoreRoute()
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
      get bufferedBacking() { return !!stopFollowing },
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
          // Avoid routing a second playing media element through WebKit on iOS.
          const buffer = await decodeReference?.().catch(() => null)
          if (stopped) return null
          level = context.createGain()
          nodes.push(level)
          level.connect(context.destination)
          if (buffer) {
            stopFollowing = followVocal(context, buffer, level, vocal, offsetSeconds)
          } else {
            const music = context.createMediaElementSource(backing)
            nodes.push(music)
            music.connect(level)
          }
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
