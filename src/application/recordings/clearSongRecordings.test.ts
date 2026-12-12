import { describe, expect, it } from 'vitest'
import { NotFoundError } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { createClearSongRecordings } from './clearSongRecordings'

function setup() {
  const repo = new InMemorySongRepository()
  return { repo, clear: createClearSongRecordings({ repo }) }
}

describe('clearSongRecordings', () => {
  it('removes all recordings and analyses for the song but keeps the song', async () => {
    const { repo, clear } = setup()
    await repo.saveSong({
      id: 'song-1',
      title: '测试',
      lyricsText: '一句',
      lines: [{ id: 'line-1', index: 0, text: '一句' }],
      createdAt: 1,
      updatedAt: 1,
    })
    await repo.replaceRecording({
      id: 'recording-1',
      songId: 'song-1',
      kind: 'user',
      scope: { kind: 'line', lineId: 'line-1' },
      bytes: new ArrayBuffer(1),
      mimeType: 'audio/webm',
      durationMs: 1000,
      sampleRate: null,
      channelCount: null,
      sizeBytes: 1,
      createdAt: 1,
      updatedAt: 1,
      schemaVersion: 1,
    })
    await repo.putAnalysis({
      id: 'analysis-1',
      recordingId: 'recording-1',
      kind: 'pitch',
      algorithm: 'yin',
      createdAt: 1,
      schemaVersion: 1,
    })

    await clear('song-1')

    await expect(repo.listRecordings('song-1')).resolves.toEqual([])
    await expect(repo.listAnalyses('recording-1')).resolves.toEqual([])
    await expect(repo.getSong('song-1')).resolves.not.toBeNull()
  })

  it('rejects an unknown song', async () => {
    const { clear } = setup()
    await expect(clear('missing')).rejects.toBeInstanceOf(NotFoundError)
  })
})
