import {
  RecorderError,
  type AudioRecorder,
  type RecordedClip,
  type RecordingOptions,
} from '@domain'

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/ogg;codecs=opus',
  'audio/mp4',
  'audio/webm',
] as const

type RecorderState = 'idle' | 'requesting' | 'recording' | 'stopping'

function chooseMimeType(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return undefined
  }
  return MIME_CANDIDATES.find((candidate) => MediaRecorder.isTypeSupported(candidate))
}

function mapRecorderError(error: unknown): RecorderError {
  if (error instanceof RecorderError) return error

  const name = error instanceof DOMException ? error.name : ''
  switch (name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return new RecorderError('permission-denied', '麦克风权限被拒绝。请在地址栏允许麦克风后重试。', {
        cause: error,
      })
    case 'NotFoundError':
    case 'DevicesNotFoundError':
      return new RecorderError('no-device', '没有检测到麦克风，请连接设备后重试。', { cause: error })
    case 'NotReadableError':
    case 'TrackStartError':
      return new RecorderError('not-readable', '麦克风被其他程序占用或无法读取。', { cause: error })
    case 'OverconstrainedError':
    case 'ConstraintNotSatisfiedError':
      return new RecorderError('constraints', '当前麦克风不支持所需参数。', { cause: error })
    default:
      return new RecorderError('unknown', '录音失败，请重试。', { cause: error })
  }
}

export class WebMediaRecorder implements AudioRecorder {
  private state: RecorderState = 'idle'
  private stream: MediaStream | null = null
  private recorder: MediaRecorder | null = null
  private chunks: Blob[] = []
  private startedAt = 0
  private stopTimer: number | null = null
  private elapsedTimer: number | null = null
  private levelRaf: number | null = null
  private audioContext: AudioContext | null = null
  private analyser: AnalyserNode | null = null
  private options: RecordingOptions = {}
  private stopPromise: Promise<RecordedClip> | null = null
  private resolveStop: ((clip: RecordedClip) => void) | null = null
  private rejectStop: ((error: unknown) => void) | null = null
  private autoStopped = false
  private cancelled = false

  async start(options: RecordingOptions = {}): Promise<void> {
    if (this.state !== 'idle') throw new RecorderError('unknown', '当前已有录音正在进行。')

    this.options = options
    this.autoStopped = false
    this.cancelled = false
    this.state = 'requesting'

    try {
      if (typeof window === 'undefined' || !window.isSecureContext) {
        throw new RecorderError('insecure-context', '麦克风需要 HTTPS 或 localhost 环境。')
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new RecorderError('unsupported', '当前浏览器不支持麦克风录音。')
      }
      if (typeof MediaRecorder === 'undefined') {
        throw new RecorderError('unsupported', '当前浏览器不支持 MediaRecorder。')
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      })

      if (this.cancelled) {
        stream.getTracks().forEach((track) => track.stop())
        this.state = 'idle'
        throw new RecorderError('cancelled', '录音已取消。')
      }

      this.stream = stream
      const mimeType = chooseMimeType()
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)

      this.recorder = recorder
      this.chunks = []
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) this.chunks.push(event.data)
      }
      recorder.onerror = (event) => {
        this.fail((event as ErrorEvent).error ?? new Error('录音失败'))
      }
      recorder.onstop = () => {
        void this.finish()
      }

      recorder.start()
      this.startedAt = performance.now()
      this.state = 'recording'
      this.startElapsedTimer()
      void this.startLevelMeter(stream)

      const maxDurationMs = options.maxDurationMs ?? 60_000
      if (maxDurationMs > 0) {
        this.stopTimer = window.setTimeout(() => {
          void this.stopAutomatically()
        }, maxDurationMs)
      }
    } catch (error) {
      this.releaseAll()
      this.state = 'idle'
      throw mapRecorderError(error)
    }
  }

  stop(): Promise<RecordedClip> {
    if (this.state === 'idle') {
      return Promise.reject(new RecorderError('unknown', '当前没有可停止的录音。'))
    }
    if (this.stopPromise) return this.stopPromise

    this.stopPromise = new Promise<RecordedClip>((resolve, reject) => {
      this.resolveStop = resolve
      this.rejectStop = reject
    })
    this.state = 'stopping'
    this.clearTimers()

    try {
      this.recorder?.stop()
    } catch (error) {
      this.fail(error)
    }

    return this.stopPromise
  }

  cancel(): void {
    this.cancelled = true
    this.clearTimers()
    this.stopLevelMeter()

    if (this.recorder) {
      this.recorder.onstop = null
      this.recorder.ondataavailable = null
      this.recorder.onerror = null
      try {
        if (this.recorder.state !== 'inactive') this.recorder.stop()
      } catch {
        // The recorder may already be inactive.
      }
    }

    this.releaseStream()
    this.chunks = []
    this.rejectStop?.(new RecorderError('cancelled', '录音已取消。'))
    this.resolveStop = null
    this.rejectStop = null
    this.stopPromise = null
    this.recorder = null
    this.state = 'idle'
  }

  private async stopAutomatically(): Promise<void> {
    if (this.state !== 'recording') return
    this.autoStopped = true
    try {
      await this.stop()
    } catch {
      // Errors are surfaced through the stop promise/callback.
    }
  }

  private async finish(): Promise<void> {
    const recorder = this.recorder
    const stream = this.stream
    const startedAt = this.startedAt
    if (!recorder) return

    try {
      const blob = new Blob(this.chunks, { type: recorder.mimeType || 'audio/webm' })
      const bytes = await blob.arrayBuffer()
      const settings = stream?.getAudioTracks()[0]?.getSettings()
      const wasAutoStopped = this.autoStopped
      const clip: RecordedClip = {
        bytes,
        mimeType: blob.type || recorder.mimeType || 'audio/webm',
        durationMs: Math.max(0, performance.now() - startedAt),
        sampleRate: settings?.sampleRate ?? null,
        channelCount: settings?.channelCount ?? null,
        autoStopped: wasAutoStopped,
      }

      this.clearTimers()
      this.stopLevelMeter()
      this.releaseStream()
      this.chunks = []
      this.recorder = null
      this.state = 'idle'

      this.resolveStop?.(clip)
      this.resolveStop = null
      this.rejectStop = null
      this.stopPromise = null

      if (wasAutoStopped) this.options.onAutoStop?.(clip)
    } catch (error) {
      this.fail(error)
    }
  }

  private fail(error: unknown): void {
    const mapped = mapRecorderError(error)
    this.clearTimers()
    this.stopLevelMeter()
    this.releaseStream()
    this.chunks = []
    this.recorder = null
    this.state = 'idle'
    this.rejectStop?.(mapped)
    this.resolveStop = null
    this.rejectStop = null
    this.stopPromise = null
  }

  private startElapsedTimer(): void {
    this.elapsedTimer = window.setInterval(() => {
      this.options.onElapsed?.(performance.now() - this.startedAt)
    }, 200)
  }

  private clearTimers(): void {
    if (this.stopTimer !== null) window.clearTimeout(this.stopTimer)
    if (this.elapsedTimer !== null) window.clearInterval(this.elapsedTimer)
    this.stopTimer = null
    this.elapsedTimer = null
  }

  private async startLevelMeter(stream: MediaStream): Promise<void> {
    try {
      const context = new AudioContext()
      this.audioContext = context
      if (context.state === 'suspended') await context.resume()

      const source = context.createMediaStreamSource(stream)
      const analyser = context.createAnalyser()
      analyser.fftSize = 512
      source.connect(analyser)
      this.analyser = analyser
      const data = new Float32Array(analyser.fftSize)
      let lastLevelAt = 0

      const tick = () => {
        if (!this.analyser) return
        this.analyser.getFloatTimeDomainData(data)
        let sum = 0
        for (const value of data) sum += value * value
        const rms = Math.sqrt(sum / data.length)
        const now = performance.now()
        if (now - lastLevelAt >= 80) {
          this.options.onLevel?.(Math.min(1, rms * 4))
          lastLevelAt = now
        }
        this.levelRaf = window.requestAnimationFrame(tick)
      }
      tick()
    } catch {
      // Level metering is optional; recording still works without it.
    }
  }

  private stopLevelMeter(): void {
    if (this.levelRaf !== null) window.cancelAnimationFrame(this.levelRaf)
    this.levelRaf = null
    this.analyser = null
    if (this.audioContext && this.audioContext.state !== 'closed') {
      void this.audioContext.close()
    }
    this.audioContext = null
  }

  private releaseStream(): void {
    this.stream?.getTracks().forEach((track) => track.stop())
    this.stream = null
  }

  private releaseAll(): void {
    this.clearTimers()
    this.stopLevelMeter()
    this.releaseStream()
    this.chunks = []
    this.recorder = null
  }
}
