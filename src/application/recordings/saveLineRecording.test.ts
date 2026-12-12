import { describe, expect, it } from 'vitest'
import { NotFoundError, type RecordedClip, type Song } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from '../../test/fakes/system'
import { createCreateSong } from '../songs/createSong'
import { createDeleteRecording } from './deleteRecording'
import { createSaveLineRecording } from './saveLineRecording'

const clip: RecordedClip = {
  bytes: new Uint8Array([9, 8, 7]).buffer,
  mimeType: 'audio/webm;codecs=opus',
  durationMs: 1500,
  sampleRate: 48000,
  channelCount: 1,
}

function setup() {
  const repo = new InMemorySongRepository()
  const ids = new FakeIdGenerator()
  const clock = new FakeClock(1_000)
  const createSong = createCreateSong({ repo, ids, clock })
  const saveLineRecording = createSaveLineRecording({ repo, ids, clock })
  const deleteRecording = createDeleteRecording({ repo })
  return { repo, ids, clock, createSong, saveLineRecording, deleteRecording }
}

async function seedSong(repo: InMemorySongRepository): Promise<Song> {
  return createCreateSong({ repo, ids: new FakeIdGenerator(), clock: new FakeClock(500) })({
    title: '测试',
    lyricsText: '第一句\n第二句',
  })
}

describe('saveLineRecording', () => {
  it('creates a user line recording with metadata', async () => {
    const { repo, saveLineRecording } = setup()
    const song = await seedSong(repo)

    const recording = await saveLineRecording({
      songId: song.id,
      lineId: song.lines[0].id,
      clip,
    })

    expect(recording).toMatchObject({
      songId: song.id,
      kind: 'user',
      scope: { kind: 'line', lineId: song.lines[0].id },
      sizeBytes: 3,
      createdAt: 1_000,
      updatedAt: 1_000,
      schemaVersion: 1,
    })
    expect([...new Uint8Array(recording.bytes)]).toEqual([9, 8, 7])
    await expect(repo.listRecordings(song.id)).resolves.toHaveLength(1)
  })

  it('replaces a previous recording', async () => {
    const { repo, saveLineRecording } = setup()
    const song = await seedSong(repo)

    const first = await saveLineRecording({ songId: song.id, lineId: song.lines[0].id, clip })
    const second = await saveLineRecording({
      songId: song.id,
      lineId: song.lines[0].id,
      clip: { ...clip, durationMs: 2000 },
      previousId: first.id,
    })

    const recordings = await repo.listRecordings(song.id)
    expect(recordings.map((recording) => recording.id)).toEqual([second.id])
  })

  it('rejects unknown songs and lines', async () => {
    const { repo, saveLineRecording } = setup()

    await expect(saveLineRecording({ songId: 'missing', lineId: 'line', clip })).rejects.toBeInstanceOf(
      NotFoundError,
    )

    const song = await seedSong(repo)
    await expect(
      saveLineRecording({ songId: song.id, lineId: 'missing-line', clip }),
    ).rejects.toBeInstanceOf(NotFoundError)
  })

  it('deletes a recording', async () => {
    const { repo, saveLineRecording, deleteRecording } = setup()
    const song = await seedSong(repo)
    const recording = await saveLineRecording({ songId: song.id, lineId: song.lines[0].id, clip })

    await deleteRecording(recording.id)

    await expect(repo.listRecordings(song.id)).resolves.toEqual([])
  })
})
