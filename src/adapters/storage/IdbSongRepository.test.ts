import { describe, expect, it } from 'vitest'
import type { AnalysisRecord, Recording, Song } from '@domain'
import { IdbSongRepository, openCantoneSingDb } from './IdbSongRepository'

let dbCounter = 0

function uniqueDbName(): string {
  dbCounter += 1
  return `cantonesing-test-${dbCounter}`
}

function makeSong(overrides: Partial<Song> = {}): Song {
  return {
    id: 'song-1',
    title: '测试歌曲',
    lyricsText: '第一句\n第二句',
    lines: [
      { id: 'line-1', index: 0, text: '第一句' },
      { id: 'line-2', index: 1, text: '第二句' },
    ],
    createdAt: 100,
    updatedAt: 100,
    ...overrides,
  }
}

function makeRecording(overrides: Partial<Recording> = {}): Recording {
  return {
    id: 'recording-1',
    songId: 'song-1',
    kind: 'user',
    scope: { kind: 'line', lineId: 'line-1' },
    bytes: new Uint8Array([1, 2, 3, 4]).buffer,
    mimeType: 'audio/webm;codecs=opus',
    durationMs: 1200,
    sampleRate: 48000,
    channelCount: 1,
    sizeBytes: 4,
    createdAt: 200,
    updatedAt: 200,
    schemaVersion: 1,
    ...overrides,
  }
}

function makeAnalysis(overrides: Partial<AnalysisRecord> = {}): AnalysisRecord {
  return {
    id: 'analysis-1',
    recordingId: 'recording-1',
    kind: 'pitch',
    algorithm: 'yin',
    createdAt: 300,
    schemaVersion: 1,
    ...overrides,
  }
}

describe('IdbSongRepository', () => {
  it('creates the v1 schema and schema version metadata', async () => {
    const db = await openCantoneSingDb(uniqueDbName())

    expect([...db.objectStoreNames].sort()).toEqual(['analyses', 'meta', 'recordings', 'songs'])
    expect(await db.get('meta', 'schemaVersion')).toEqual({ key: 'schemaVersion', value: 1 })
    db.close()
  })

  it('persists songs across repository instances', async () => {
    const dbName = uniqueDbName()
    const first = new IdbSongRepository(dbName)
    await first.saveSong(makeSong())
    await first.close()

    const second = new IdbSongRepository(dbName)
    await expect(second.getSong('song-1')).resolves.toEqual(makeSong())
    await expect(second.listSongs()).resolves.toEqual([makeSong()])
    await second.close()
  })

  it('round-trips recording bytes and metadata', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.saveSong(makeSong())
    await repo.replaceRecording(makeRecording())

    const [recording] = await repo.listRecordings('song-1')

    expect(recording.mimeType).toBe('audio/webm;codecs=opus')
    expect(recording.durationMs).toBe(1200)
    expect(recording.sampleRate).toBe(48000)
    expect(recording.channelCount).toBe(1)
    expect([...new Uint8Array(recording.bytes)]).toEqual([1, 2, 3, 4])
    await repo.close()
  })

  it('round-trips a full-passage recording', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.saveSong(makeSong())
    const full = makeRecording({ id: 'full-1', scope: { kind: 'full' }, durationMs: 15_000 })
    await repo.replaceRecording(full)

    const [recording] = await repo.listRecordings('song-1')

    expect(recording.scope).toEqual({ kind: 'full' })
    expect(recording.durationMs).toBe(15_000)
    await repo.close()
  })

  it('replaces a recording and removes its analyses atomically', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.saveSong(makeSong())
    await repo.replaceRecording(makeRecording())
    await repo.putAnalysis(makeAnalysis())

    const next = makeRecording({ id: 'recording-2', createdAt: 400 })
    await repo.replaceRecording(next, 'recording-1')

    const recordings = await repo.listRecordings('song-1')
    expect(recordings.map((recording) => recording.id)).toEqual(['recording-2'])
    await expect(repo.listAnalyses('recording-1')).resolves.toEqual([])
    await repo.close()
  })

  it('cascades song deletion to recordings and analyses', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.saveSong(makeSong())
    await repo.replaceRecording(makeRecording())
    await repo.putAnalysis(makeAnalysis())

    await repo.deleteSong('song-1')

    await expect(repo.getSong('song-1')).resolves.toBeNull()
    await expect(repo.listRecordings('song-1')).resolves.toEqual([])
    await expect(repo.listAnalyses('recording-1')).resolves.toEqual([])
    await repo.close()
  })
})
