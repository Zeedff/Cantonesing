import { describe, expect, it } from 'vitest'
import type { Recording } from '@domain'
import { buildRecordingFileName, createExportFullRecording } from './exportFullRecording'

const recording: Recording = {
  id: 'r1',
  songId: 's1',
  kind: 'user',
  scope: { kind: 'full' },
  bytes: new Uint8Array([1, 2, 3]).buffer,
  mimeType: 'audio/webm;codecs=opus',
  durationMs: 12_000,
  sampleRate: 48000,
  channelCount: 1,
  sizeBytes: 3,
  createdAt: 1,
  updatedAt: 1,
  schemaVersion: 1,
}

describe('exportFullRecording', () => {
  it('builds a safe filename with the original format extension', () => {
    expect(buildRecordingFileName('歌/曲：测试', 'audio/webm;codecs=opus')).toBe(
      '歌_曲_测试-整段录音.webm',
    )
    expect(buildRecordingFileName('', 'audio/mp4')).toBe('cantonesing-整段录音.m4a')
  })

  it('hands the original bytes and MIME type to the file saver', () => {
    const saved: unknown[] = []
    const exportRecording = createExportFullRecording({
      fileSaver: { saveFile: (file) => saved.push(file) },
    })

    const name = exportRecording('测试歌曲', recording)

    expect(name).toBe('测试歌曲-整段录音.webm')
    expect(saved).toEqual([
      {
        name: '测试歌曲-整段录音.webm',
        mimeType: 'audio/webm;codecs=opus',
        bytes: recording.bytes,
      },
    ])
  })
})
