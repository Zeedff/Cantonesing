import { describe, expect, it } from 'vitest'
import { NotFoundError, type RecordedClip } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from '../../test/fakes/system'
import { createCreateSong } from '../songs/createSong'
import { createSaveFullRecording } from './saveFullRecording'

const clip: RecordedClip = {
  bytes: new Uint8Array([5, 4, 3, 2]).buffer,
  mimeType: 'audio/webm;codecs=opus',
  durationMs: 12_000,
  sampleRate: 48000,
  channelCount: 1,
}

function setup() {
  const repo = new InMemorySongRepository()
  const ids = new FakeIdGenerator()
  const clock = new FakeClock(2_000)
  const createSong = createCreateSong({ repo, ids, clock })
  const saveFullRecording = createSaveFullRecording({ repo, ids, clock })
  return { repo, createSong, saveFullRecording }
}

describe('saveFullRecording', () => {
  it('creates a user full-passage recording and persists it', async () => {
    const { repo, createSong, saveFullRecording } = setup()
    const song = await createSong({ title: '测试', lyricsText: '第一句\n第二句' })

    const recording = await saveFullRecording({ songId: song.id, clip })

    expect(recording).toMatchObject({
      songId: song.id,
      kind: 'user',
      scope: { kind: 'full' },
      sizeBytes: 4,
      durationMs: 12_000,
      createdAt: 2_000,
      updatedAt: 2_000,
      schemaVersion: 1,
    })
    await expect(repo.listRecordings(song.id)).resolves.toEqual([recording])
  })

  it('replaces the previous full recording', async () => {
    const { repo, createSong, saveFullRecording } = setup()
    const song = await createSong({ title: '测试', lyricsText: '第一句' })

    const first = await saveFullRecording({ songId: song.id, clip })
    const second = await saveFullRecording({
      songId: song.id,
      clip: { ...clip, durationMs: 20_000 },
      previousId: first.id,
    })

    const recordings = await repo.listRecordings(song.id)
    expect(recordings.map((recording) => recording.id)).toEqual([second.id])
    expect(recordings[0].durationMs).toBe(20_000)
  })

  it('rejects an unknown song', async () => {
    const { saveFullRecording } = setup()

    await expect(saveFullRecording({ songId: 'missing', clip })).rejects.toBeInstanceOf(
      NotFoundError,
    )
  })
})
