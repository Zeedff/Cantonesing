import { describe, expect, it } from 'vitest'
import type { AnalysisRecord, Recording, ReferenceTrack, Song } from '@domain'
import { openDB } from 'idb'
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

function makeReferenceTrack(overrides: Partial<ReferenceTrack> = {}): ReferenceTrack {
  return {
    songId: 'song-1',
    bytes: new Uint8Array([5, 6, 7]).buffer,
    mimeType: 'audio/mpeg',
    fileName: 'song.mp3',
    durationMs: null,
    sizeBytes: 3,
    lrcText: '[00:01]第一句',
    lineTimings: [{ lineId: 'line-1', startMs: 1000, endMs: null }],
    unmatchedLrcCount: 0,
    createdAt: 400,
    updatedAt: 400,
    schemaVersion: 2,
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
  it('creates the v3 schema and schema version metadata', async () => {
    const db = await openCantoneSingDb(uniqueDbName())

    expect([...db.objectStoreNames].sort()).toEqual([
      'analyses',
      'meta',
      'recordings',
      'referenceTracks',
      'songs',
    ])
    expect(await db.get('meta', 'schemaVersion')).toEqual({ key: 'schemaVersion', value: 3 })
    db.close()
  })

  it('migrates a realistic v1 database to v3 without losing data or indexes', async () => {
    const dbName = uniqueDbName()
    const legacy = await openDB(dbName, 1, {
      upgrade(database) {
        const songs = database.createObjectStore('songs', { keyPath: 'id' })
        songs.createIndex('by-updated', 'updatedAt')

        const recordings = database.createObjectStore('recordings', { keyPath: 'id' })
        recordings.createIndex('by-song', 'songId')
        recordings.createIndex('by-line', 'lineId')
        recordings.createIndex('by-song-scope', ['songId', 'scopeKind'])
        recordings.createIndex('by-line-kind', ['lineId', 'kind'])
        recordings.createIndex('by-created', 'createdAt')

        const analyses = database.createObjectStore('analyses', { keyPath: 'id' })
        analyses.createIndex('by-recording', 'recordingId')

        database.createObjectStore('meta', { keyPath: 'key' })
      },
    })
    await legacy.put('songs', makeSong())
    await legacy.put('recordings', {
      ...makeRecording(),
      scopeKind: 'line',
      lineId: 'line-1',
      referenceSync: { startMs: 1000, vocalSkipMs: 180, referenceTrackUpdatedAt: 2 },
    })
    await legacy.put('analyses', makeAnalysis())
    await legacy.put('meta', { key: 'schemaVersion', value: 1 })
    legacy.close()

    const upgraded = await openCantoneSingDb(dbName)
    expect([...upgraded.objectStoreNames]).toContain('referenceTracks')
    expect(await upgraded.get('meta', 'schemaVersion')).toEqual({ key: 'schemaVersion', value: 3 })
    upgraded.close()

    const repo = new IdbSongRepository(dbName)
    await expect(repo.listSongs()).resolves.toEqual([makeSong()])
    await expect(repo.listRecordings('song-1')).resolves.toHaveLength(1)
    await expect(repo.listAnalyses('recording-1')).resolves.toHaveLength(1)

    await repo.putReferenceTrack(makeReferenceTrack())
    await repo.deleteSong('song-1')

    await expect(repo.listSongs()).resolves.toEqual([])
    await expect(repo.listRecordings('song-1')).resolves.toEqual([])
    await expect(repo.listAnalyses('recording-1')).resolves.toEqual([])
    await expect(repo.getReferenceTrack('song-1')).resolves.toBeNull()
    await repo.close()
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

  it('migrates a v2 database to v3 without recreating stores', async () => {
    const dbName = uniqueDbName()
    const legacy = await openDB(dbName, 2, {
      upgrade(database) {
        database.createObjectStore('songs', { keyPath: 'id' }).createIndex('by-updated', 'updatedAt')
        const recordings = database.createObjectStore('recordings', { keyPath: 'id' })
        recordings.createIndex('by-song', 'songId')
        recordings.createIndex('by-line', 'lineId')
        recordings.createIndex('by-song-scope', ['songId', 'scopeKind'])
        recordings.createIndex('by-line-kind', ['lineId', 'kind'])
        recordings.createIndex('by-created', 'createdAt')
        database.createObjectStore('analyses', { keyPath: 'id' }).createIndex('by-recording', 'recordingId')
        database.createObjectStore('referenceTracks', { keyPath: 'songId' })
        database.createObjectStore('meta', { keyPath: 'key' })
      },
    })
    await legacy.put('songs', makeSong())
    await legacy.put('recordings', {
      ...makeRecording(),
      scopeKind: 'line',
      lineId: 'line-1',
      referenceSync: { startMs: 1000, vocalSkipMs: 180, referenceTrackUpdatedAt: 2 },
    })
    await legacy.put('referenceTracks', makeReferenceTrack())
    await legacy.put('meta', { key: 'schemaVersion', value: 2 })
    legacy.close()

    const repo = new IdbSongRepository(dbName)

    await expect(repo.listSongs()).resolves.toEqual([makeSong()])
    await expect(repo.listRecordings('song-1')).resolves.toMatchObject([
      { referenceSync: { startMs: 1000, vocalSkipMs: 180, referenceTrackUpdatedAt: 2 } },
    ])
    await expect(repo.getReferenceTrack('song-1')).resolves.toMatchObject({
      fileName: 'song.mp3',
    })
    await repo.close()
  })

  it('round-trips reference sync and a reference-full take', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    const sync = { startMs: 12_000, vocalSkipMs: 1_850, referenceTrackUpdatedAt: 400 }
    await repo.replaceRecording(
      makeRecording({
        id: 'reference-full-1',
        scope: { kind: 'reference-full' },
        referenceSync: sync,
      }),
    )

    const [recording] = await repo.listRecordings('song-1')

    expect(recording.scope).toEqual({ kind: 'reference-full' })
    expect(recording.referenceSync).toEqual(sync)
    await repo.close()
  })

  it('round-trips a reference track and reports existence', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.putReferenceTrack(makeReferenceTrack())

    await expect(repo.hasReferenceTrack('song-1')).resolves.toBe(true)
    const track = await repo.getReferenceTrack('song-1')
    expect(track?.fileName).toBe('song.mp3')
    expect([...new Uint8Array(track?.bytes ?? new ArrayBuffer(0))]).toEqual([5, 6, 7])

    await repo.deleteReferenceTrack('song-1')
    await expect(repo.hasReferenceTrack('song-1')).resolves.toBe(false)
    await expect(repo.getReferenceTrack('song-1')).resolves.toBeNull()
    await repo.close()
  })

  it('clears all recordings for one song and keeps other songs and reference tracks', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.saveSong(makeSong())
    await repo.saveSong(makeSong({ id: 'song-2', title: '另一首' }))
    await repo.replaceRecording(makeRecording())
    await repo.replaceRecording(
      makeRecording({ id: 'recording-2', songId: 'song-2' }),
    )
    await repo.putAnalysis(makeAnalysis())
    await repo.putAnalysis(makeAnalysis({ id: 'analysis-2', recordingId: 'recording-2' }))
    await repo.putReferenceTrack(makeReferenceTrack())

    await repo.deleteRecordingsForSong('song-1')

    await expect(repo.listRecordings('song-1')).resolves.toEqual([])
    await expect(repo.listAnalyses('recording-1')).resolves.toEqual([])
    await expect(repo.listRecordings('song-2')).resolves.toHaveLength(1)
    await expect(repo.listAnalyses('recording-2')).resolves.toHaveLength(1)
    await expect(repo.getReferenceTrack('song-1')).resolves.not.toBeNull()
    await repo.close()
  })

  it('cascades song deletion to recordings, analyses, and reference tracks', async () => {
    const repo = new IdbSongRepository(uniqueDbName())
    await repo.saveSong(makeSong())
    await repo.replaceRecording(makeRecording())
    await repo.putAnalysis(makeAnalysis())
    await repo.putReferenceTrack(makeReferenceTrack())

    await repo.deleteSong('song-1')

    await expect(repo.getSong('song-1')).resolves.toBeNull()
    await expect(repo.listRecordings('song-1')).resolves.toEqual([])
    await expect(repo.listAnalyses('recording-1')).resolves.toEqual([])
    await expect(repo.getReferenceTrack('song-1')).resolves.toBeNull()
    await repo.close()
  })
})
