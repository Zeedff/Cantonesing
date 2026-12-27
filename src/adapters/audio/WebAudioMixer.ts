// One lazy context for iOS playback. Media elements still own decoding, seeks and timing.
export class WebAudioMixer {
  private context?: AudioContext

  connect(vocal: HTMLAudioElement, backing?: HTMLAudioElement | null) {
    if (!this.context || this.context.state === 'closed') this.context = new AudioContext()
    const context = this.context
    const nodes: AudioNode[] = []
    const disconnect = () => {
      for (const node of nodes) node.disconnect()
    }

    try {
      // Downmix even old stereo recordings with a silent side. Send the same
      // mono signal to both outputs without folding the reference into mono.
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

      let level: GainNode | undefined
      if (backing) {
        const music = context.createMediaElementSource(backing)
        nodes.push(music)
        level = context.createGain()
        nodes.push(level)
        music.connect(level)
        level.connect(context.destination)
      }

      return {
        disconnect,
        resume: () => context.state === 'running' ? Promise.resolve() : context.resume(),
        setBackingVolume(volume: number) {
          if (level) level.gain.value = volume
        },
      }
    } catch (error) {
      disconnect()
      throw error
    }
  }
}

export type PlaybackMix = ReturnType<WebAudioMixer['connect']>
