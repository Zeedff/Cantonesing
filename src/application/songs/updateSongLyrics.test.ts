import { describe, expect, it } from 'vitest'
import { ValidationError, type ReferenceTrack, type Song } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from '../../test/fakes/system'
import { createUpdateSongLyrics } from './updateSongLyrics'

const song: Song = {
  id: 'song-1',
  title: '测试',
  lyricsText: '',
  lines: [],
  createdAt: 1,
  updatedAt: 1,
}

function setup() {
  const repo = new InMemorySongRepository()
  const clock = new FakeClock(2_000)
  const ids = new FakeIdGenerator()
  return {
    repo,
    updateLyrics: createUpdateSongLyrics({ repo, ids, clock }),
  }
}

describe('updateSongLyrics', () => {
  it('adds lyrics to an empty song', async () => {
    const { repo, updateLyrics } = setup()
    await repo.saveSong(song)

    const result = await updateLyrics({ songId: song.id, lyricsText: '第一句\n第二句' })

    expect(result.song.lines.map((line) => line.text)).toEqual(['第一句', '第二句'])
    expect(result.song.updatedAt).toBe(2_000)
    await expect(repo.getSong(song.id)).resolves.toEqual(result.song)
  })

  it('rejects empty lyrics and leaves the song unchanged', async () => {
    const { repo, updateLyrics } = setup()
    await repo.saveSong(song)

    await expect(updateLyrics({ songId: song.id, lyricsText: '   ' })).rejects.toBeInstanceOf(
      ValidationError,
    )
    await expect(repo.getSong(song.id)).resolves.toEqual(song)
  })

  it('re-aligns an existing LRC track to the new lyrics', async () => {
    const { repo, updateLyrics } = setup()
    await repo.saveSong(song)
    const track: ReferenceTrack = {
      songId: song.id,
      bytes: new Uint8Array([1]).buffer,
      mimeType: 'audio/mpeg',
      fileName: 'reference.mp3',
      durationMs: null,
      sizeBytes: 1,
      lrcText: '[00:01.00]第一句\n[00:02.00]第二句',
      lineTimings: [],
      unmatchedLrcCount: 0,
      createdAt: 1,
      updatedAt: 1,
      schemaVersion: 2,
    }
    await repo.putReferenceTrack(track)

    const result = await updateLyrics({ songId: song.id, lyricsText: '第一句\n第二句' })

    expect(result.track?.lineTimings).toHaveLength(2)
    expect(result.track?.lineTimings.map((timing) => timing.lineId)).toEqual(
      result.song.lines.map((line) => line.id),
    )
    await expect(repo.getReferenceTrack(song.id)).resolves.toEqual(result.track)
  })
})
