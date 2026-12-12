import {
  StorageError,
  type AnalysisRecord,
  type Id,
  type Recording,
  type ReferenceTrack,
  type Song,
  type SongRepository,
} from '@domain'
import { openDB, type DBSchema, type IDBPDatabase } from 'idb'

const DEFAULT_DB_NAME = 'cantonesing'
const DB_VERSION = 3

interface StoredRecording extends Recording {
  scopeKind: Recording['scope']['kind']
  lineId?: Id
}

interface CantoneSingDB extends DBSchema {
  songs: {
    key: Id
    value: Song
    indexes: { 'by-updated': number }
  }
  recordings: {
    key: Id
    value: StoredRecording
    indexes: {
      'by-song': Id
      'by-line': Id
      'by-song-scope': [Id, Recording['scope']['kind']]
      'by-line-kind': [Id, Recording['kind']]
      'by-created': number
    }
  }
  analyses: {
    key: Id
    value: AnalysisRecord
    indexes: { 'by-recording': Id }
  }
  referenceTracks: {
    key: Id
    value: ReferenceTrack
  }
  meta: {
    key: string
    value: { key: string; value: unknown }
  }
}

export async function openCantoneSingDb(dbName = DEFAULT_DB_NAME): Promise<IDBPDatabase<CantoneSingDB>> {
  return openDB<CantoneSingDB>(dbName, DB_VERSION, {
    upgrade(database, oldVersion, _newVersion, transaction) {
      if (oldVersion < 1) {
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
      }

      if (oldVersion < 2) {
        database.createObjectStore('referenceTracks', { keyPath: 'songId' })
      }

      transaction.objectStore('meta').put({ key: 'schemaVersion', value: DB_VERSION })
    },
  })
}

function toStored(recording: Recording): StoredRecording {
  return {
    ...recording,
    scopeKind: recording.scope.kind,
    ...(recording.scope.kind === 'line' ? { lineId: recording.scope.lineId } : {}),
  }
}

function fromStored(stored: StoredRecording): Recording {
  return {
    id: stored.id,
    songId: stored.songId,
    kind: stored.kind,
    scope: stored.scope,
    bytes: stored.bytes,
    mimeType: stored.mimeType,
    durationMs: stored.durationMs,
    sampleRate: stored.sampleRate,
    channelCount: stored.channelCount,
    autoStopped: stored.autoStopped,
    sizeBytes: stored.sizeBytes,
    createdAt: stored.createdAt,
    updatedAt: stored.updatedAt,
    ...(stored.referenceSync ? { referenceSync: stored.referenceSync } : {}),
    schemaVersion: stored.schemaVersion,
  }
}

function mapStorageError(error: unknown): StorageError {
  if (error instanceof StorageError) return error

  const name = error instanceof DOMException ? error.name : ''
  if (name === 'QuotaExceededError') {
    return new StorageError('quota', '本地存储空间不足，请删除部分录音后重试。', { cause: error })
  }
  if (name === 'VersionError') {
    return new StorageError('version', '本地数据库版本不兼容，请刷新页面或联系维护者。', { cause: error })
  }
  if (name === 'InvalidStateError' || name === 'UnknownError') {
    return new StorageError('unavailable', '本地数据库暂时不可用，请重试。', { cause: error })
  }
  return new StorageError('unknown', '本地存储操作失败。', { cause: error })
}

export class IdbSongRepository implements SongRepository {
  private readonly dbName: string
  private dbPromise: Promise<IDBPDatabase<CantoneSingDB>> | null = null

  constructor(dbName = DEFAULT_DB_NAME) {
    this.dbName = dbName
  }

  async listSongs(): Promise<Song[]> {
    return this.run(async (db) => {
      const songs = await db.getAllFromIndex('songs', 'by-updated')
      return songs.reverse()
    })
  }

  async getSong(id: Id): Promise<Song | null> {
    return this.run(async (db) => (await db.get('songs', id)) ?? null)
  }

  async saveSong(song: Song): Promise<void> {
    await this.run((db) => db.put('songs', song))
  }

  async deleteSong(id: Id): Promise<void> {
    await this.run(async (db) => {
      const tx = db.transaction(['songs', 'recordings', 'analyses', 'referenceTracks'], 'readwrite')
      const recordings = tx.objectStore('recordings')
      const analyses = tx.objectStore('analyses')

      let recordingCursor = await recordings.index('by-song').openCursor(id)
      while (recordingCursor) {
        const recordingId = recordingCursor.value.id
        await recordingCursor.delete()

        let analysisCursor = await analyses.index('by-recording').openCursor(recordingId)
        while (analysisCursor) {
          await analysisCursor.delete()
          analysisCursor = await analysisCursor.continue()
        }

        recordingCursor = await recordingCursor.continue()
      }

      await tx.objectStore('referenceTracks').delete(id)
      await tx.objectStore('songs').delete(id)
      await tx.done
    })
  }

  async listRecordings(songId: Id): Promise<Recording[]> {
    return this.run(async (db) => {
      const recordings = await db.getAllFromIndex('recordings', 'by-song', songId)
      return recordings.map(fromStored).sort((a, b) => a.createdAt - b.createdAt)
    })
  }

  async replaceRecording(next: Recording, previousId?: Id): Promise<void> {
    await this.run(async (db) => {
      const tx = db.transaction(['recordings', 'analyses'], 'readwrite')

      if (previousId) {
        await tx.objectStore('recordings').delete(previousId)
        let analysisCursor = await tx.objectStore('analyses').index('by-recording').openCursor(previousId)
        while (analysisCursor) {
          await analysisCursor.delete()
          analysisCursor = await analysisCursor.continue()
        }
      }

      await tx.objectStore('recordings').put(toStored(next))
      await tx.done
    })
  }

  async deleteRecording(id: Id): Promise<void> {
    await this.run(async (db) => {
      const tx = db.transaction(['recordings', 'analyses'], 'readwrite')
      await tx.objectStore('recordings').delete(id)

      let analysisCursor = await tx.objectStore('analyses').index('by-recording').openCursor(id)
      while (analysisCursor) {
        await analysisCursor.delete()
        analysisCursor = await analysisCursor.continue()
      }

      await tx.done
    })
  }

  async deleteRecordingsForSong(songId: Id): Promise<void> {
    await this.run(async (db) => {
      const tx = db.transaction(['recordings', 'analyses'], 'readwrite')
      const recordings = tx.objectStore('recordings')
      const analyses = tx.objectStore('analyses')

      let recordingCursor = await recordings.index('by-song').openCursor(songId)
      while (recordingCursor) {
        const recordingId = recordingCursor.value.id
        await recordingCursor.delete()

        let analysisCursor = await analyses.index('by-recording').openCursor(recordingId)
        while (analysisCursor) {
          await analysisCursor.delete()
          analysisCursor = await analysisCursor.continue()
        }

        recordingCursor = await recordingCursor.continue()
      }

      await tx.done
    })
  }

  async putAnalysis(analysis: AnalysisRecord): Promise<void> {
    await this.run((db) => db.put('analyses', analysis))
  }

  async listAnalyses(recordingId: Id): Promise<AnalysisRecord[]> {
    return this.run((db) => db.getAllFromIndex('analyses', 'by-recording', recordingId))
  }

  async getReferenceTrack(songId: Id): Promise<ReferenceTrack | null> {
    return this.run(async (db) => (await db.get('referenceTracks', songId)) ?? null)
  }

  async hasReferenceTrack(songId: Id): Promise<boolean> {
    return this.run(async (db) => (await db.count('referenceTracks', songId)) > 0)
  }

  async putReferenceTrack(track: ReferenceTrack): Promise<void> {
    await this.run((db) => db.put('referenceTracks', track))
  }

  async deleteReferenceTrack(songId: Id): Promise<void> {
    await this.run((db) => db.delete('referenceTracks', songId))
  }

  async close(): Promise<void> {
    if (!this.dbPromise) return
    try {
      const db = await this.dbPromise
      db.close()
    } finally {
      this.dbPromise = null
    }
  }

  private async database(): Promise<IDBPDatabase<CantoneSingDB>> {
    if (!this.dbPromise) {
      this.dbPromise = openCantoneSingDb(this.dbName).catch((error: unknown) => {
        this.dbPromise = null
        throw mapStorageError(error)
      })
    }
    return this.dbPromise
  }

  private async run<T>(operation: (db: IDBPDatabase<CantoneSingDB>) => Promise<T>): Promise<T> {
    try {
      const db = await this.database()
      return await operation(db)
    } catch (error) {
      throw mapStorageError(error)
    }
  }
}
