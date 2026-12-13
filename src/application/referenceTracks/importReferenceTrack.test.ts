import { describe, expect, it } from 'vitest'
import { NotFoundError, ValidationError, type Song } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from '../../test/fakes/system'
import { createDeleteReferenceTrack } from './deleteReferenceTrack'
import { createGetReferenceTrack } from './getReferenceTrack'
import { createImportReferenceTrack } from './importReferenceTrack'

const song: Song = {
  id: 'song-1',
  title: '测试歌曲',
  lyricsText: '第一句\n第二句',
  lines: [
    { id: 'line-1', index: 0, text: '第一句' },
    { id: 'line-2', index: 1, text: '第二句' },
  ],
  createdAt: 1,
  updatedAt: 1,
}

function audio(overrides: Partial<{ fileName: string; mimeType: string; bytes: ArrayBuffer }> = {}) {
  const bytes = overrides.bytes ?? new Uint8Array([1, 2, 3]).buffer
  return {
    fileName: overrides.fileName ?? 'reference.mp3',
    mimeType: overrides.mimeType ?? 'audio/mpeg',
    sizeBytes: bytes.byteLength,
    bytes,
  }
}

function setup() {
  const repo = new InMemorySongRepository()
  const clock = new FakeClock(1_000)
  const importTrack = createImportReferenceTrack({ repo, ids: new FakeIdGenerator(), clock })
  return { repo, clock, importTrack }
}

describe('importReferenceTrack', () => {
  it('stores audio-only imports without timings', async () => {
    const { repo, importTrack } = setup()
    await repo.saveSong(song)

    const result = await importTrack({ songId: song.id, audio: audio() })

    expect(result.track.fileName).toBe('reference.mp3')
    expect(result.track.lineTimings).toEqual([])
    expect(result.track.lrcText).toBeUndefined()
    expect(result.unmatchedSongCount).toBe(2)
    await expect(repo.getReferenceTrack(song.id)).resolves.toEqual(result.track)
  })

  it('parses and aligns an LRC file', async () => {
    const { repo, importTrack } = setup()
    await repo.saveSong(song)

    const result = await importTrack({
      songId: song.id,
      audio: audio(),
      lrcText: '[00:01.00]第一句\n[00:03.50]第二句',
    })

    expect(result.track.lineTimings).toEqual([
      { lineId: 'line-1', startMs: 1000, endMs: 3500 },
      { lineId: 'line-2', startMs: 3500, endMs: null },
    ])
    expect(result.unmatchedLrcCount).toBe(0)
    expect(result.unmatchedSongCount).toBe(0)
  })

  it('seeds lyrics from LRC when the song has none', async () => {
    const { repo, importTrack } = setup()
    const emptySong: Song = { ...song, lyricsText: '', lines: [] }
    await repo.saveSong(emptySong)

    const result = await importTrack({
      songId: emptySong.id,
      audio: audio(),
      lrcText: '[00:01.00]第一句\n[00:03.50]第二句',
    })

    const saved = await repo.getSong(emptySong.id)
    expect(saved?.lines.map((line) => line.text)).toEqual(['第一句', '第二句'])
    expect(saved?.lyricsText).toBe('第一句\n第二句')
    expect(result.lyricsImported).toBe(true)
    expect(result.unmatchedLrcCount).toBe(0)
    expect(result.unmatchedSongCount).toBe(0)
    expect(result.track.lineTimings).toHaveLength(2)
  })

  it('does not overwrite existing lyrics when importing LRC', async () => {
    const { repo, importTrack } = setup()
    await repo.saveSong(song)

    const result = await importTrack({
      songId: song.id,
      audio: audio(),
      lrcText: '[00:01.00]第一句\n[00:03.50]第二句',
    })

    await expect(repo.getSong(song.id)).resolves.toEqual(song)
    expect(result.lyricsImported).toBe(false)
  })

  it('replaces an existing track but preserves its createdAt', async () => {
    const { repo, clock, importTrack } = setup()
    await repo.saveSong(song)
    const first = await importTrack({ songId: song.id, audio: audio() })

    clock.advance(500)
    const second = await importTrack({
      songId: song.id,
      audio: audio({ fileName: 'new.m4a', mimeType: 'audio/mp4' }),
    })

    expect(second.track.createdAt).toBe(first.track.createdAt)
    expect(second.track.updatedAt).toBe(1_500)
    expect(second.track.fileName).toBe('new.m4a')
  })

  it('rejects missing songs, non-audio files, empty files, and unparseable LRC', async () => {
    const { repo, importTrack } = setup()

    await expect(importTrack({ songId: 'missing', audio: audio() })).rejects.toBeInstanceOf(
      NotFoundError,
    )

    await repo.saveSong(song)
    await expect(
      importTrack({ songId: song.id, audio: audio({ mimeType: 'text/plain' }) }),
    ).rejects.toBeInstanceOf(ValidationError)
    await expect(
      importTrack({ songId: song.id, audio: audio({ bytes: new ArrayBuffer(0) }) }),
    ).rejects.toBeInstanceOf(ValidationError)
    await expect(
      importTrack({ songId: song.id, audio: audio(), lrcText: '没有时间戳' }),
    ).rejects.toBeInstanceOf(ValidationError)
    await expect(
      importTrack({
        songId: song.id,
        audio: {
          ...audio(),
          bytes: { byteLength: 100 * 1024 * 1024 + 1 } as ArrayBuffer,
        },
      }),
    ).rejects.toBeInstanceOf(ValidationError)
    await expect(
      importTrack({
        songId: song.id,
        audio: audio(),
        lrcText: 'x'.repeat(2 * 1024 * 1024 + 1),
      }),
    ).rejects.toBeInstanceOf(ValidationError)
  })
})

describe('get/deleteReferenceTrack', () => {
  it('returns null and deletes by song id', async () => {
    const { repo, importTrack } = setup()
    await repo.saveSong(song)
    await importTrack({ songId: song.id, audio: audio() })

    const getTrack = createGetReferenceTrack({ repo })
    const deleteTrack = createDeleteReferenceTrack({ repo })

    expect(await getTrack(song.id)).not.toBeNull()
    await deleteTrack(song.id)
    await expect(getTrack(song.id)).resolves.toBeNull()
  })

  it('rejects unknown songs', async () => {
    const repo = new InMemorySongRepository()
    await expect(createGetReferenceTrack({ repo })('missing')).rejects.toBeInstanceOf(NotFoundError)
    await expect(createDeleteReferenceTrack({ repo })('missing')).rejects.toBeInstanceOf(NotFoundError)
  })
})
