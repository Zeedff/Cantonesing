/** Keep the reference stereo and follow the vocal element's actual playback clock. */
export function followVocal(
  context: AudioContext,
  buffer: AudioBuffer,
  level: GainNode,
  vocal: HTMLAudioElement,
  offsetSeconds: number,
): () => void {
  let source: AudioBufferSourceNode | undefined
  function pause() {
    source?.stop()
    source?.disconnect()
    source = undefined
  }
  function start() {
    if (source || vocal.paused || vocal.seeking || vocal.ended) return
    const position = Math.max(0, vocal.currentTime + offsetSeconds)
    if (position >= buffer.duration) return
    source = context.createBufferSource()
    source.buffer = buffer
    source.connect(level)
    source.start(0, position)
  }

  // A buffer source is single-use. Changes of volume never replace it.
  const stops = ['pause', 'seeking', 'waiting', 'ended', 'error']
  const starts = ['playing', 'seeked']
  for (const event of stops) vocal.addEventListener(event, pause)
  for (const event of starts) vocal.addEventListener(event, start)
  return () => {
    pause()
    for (const event of stops) vocal.removeEventListener(event, pause)
    for (const event of starts) vocal.removeEventListener(event, start)
  }
}

// WebKit can leave a Web Audio context on the ambient route after microphone use.
// Only request the media playback route while playing a take.
export function requestPlaybackRoute(): () => void {
  const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession
  if (!session) return () => {}
  const previous = session.type
  try {
    session.type = 'playback'
  } catch {
    return () => {}
  }
  return () => {
    try {
      if (session.type === 'playback') session.type = previous
    } catch {
      // The OS can take ownership during interruptions.
    }
  }
}
