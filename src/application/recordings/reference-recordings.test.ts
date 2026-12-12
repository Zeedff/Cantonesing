import { describe, expect, it } from 'vitest'
import type { RecordedClip, Song } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from '../../test/fakes/system'
import { createSaveLineRecording } from './saveLineRecording'
import { createSaveReferenceFullRecording } from './saveReferenceFullRecording'

const song: Song = {
  id: 'song-1',
  title: '测试歌曲',
  lyricsText: '第一句',
  lines: [{ id: 'line-1', index: 0, text: '第一句' }],
  createdAt: 1,
  updatedAt: 1,
}

function clip(): RecordedClip {
  return {
    bytes: new Uint8Array([1, 2, 3]).buffer,
    mimeType: 'audio/webm;codecs=opus',
    durationMs: 2_000,
    sampleRate: 48000,
    channelCount: 1,
  }
}

const sync = { startMs: 3_000, vocalSkipMs: 1_620, referenceTrackUpdatedAt: 50 }

function setup() {
  const repo = new InMemorySongRepository()
  const clock = new FakeClock(1_000)
  const ids = new FakeIdGenerator()
  return {
    repo,
    saveLine: createSaveLineRecording({ repo, ids, clock }),
    saveReferenceFull: createSaveReferenceFullRecording({ repo, ids, clock }),
  }
}

describe('reference singing recordings', () => {
  it('saves a full reference take with sync and replaces the previous one', async () => {
    const { repo, saveReferenceFull } = setup()
    await repo.saveSong(song)

    const first = await saveReferenceFull({
      songId: song.id,
      clip: clip(),
      referenceSync: sync,
    })
    const second = await saveReferenceFull({
      songId: song.id,
      clip: { ...clip(), durationMs: 3_000 },
      referenceSync: { ...sync, startMs: 5_000 },
      previousId: first.id,
    })

    const recordings = await repo.listRecordings(song.id)
    expect(recordings).toHaveLength(1)
    expect(recordings[0].id).toBe(second.id)
    expect(recordings[0].scope).toEqual({ kind: 'reference-full' })
    expect(recordings[0].referenceSync).toEqual({ ...sync, startMs: 5_000 })
  })

  it('saves a line take with sync as the same line-scoped recording', async () => {
    const { repo, saveLine } = setup()
    await repo.saveSong(song)

    const saved = await saveLine({
      songId: song.id,
      lineId: 'line-1',
      clip: clip(),
      referenceSync: sync,
    })

    expect(saved.scope).toEqual({ kind: 'line', lineId: 'line-1' })
    expect(saved.referenceSync).toEqual(sync)
    await expect(repo.listRecordings(song.id)).resolves.toEqual([saved])
  })

  it('omits sync for an ordinary line recording', async () => {
    const { repo, saveLine } = setup()
    await repo.saveSong(song)

    const saved = await saveLine({ songId: song.id, lineId: 'line-1', clip: clip() })

    expect(saved.referenceSync).toBeUndefined()
  })
})
