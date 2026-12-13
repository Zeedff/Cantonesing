import { describe, expect, it } from 'vitest'
import { ValidationError } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { FakeClock, FakeIdGenerator } from '../../test/fakes/system'
import { createCreateSong } from './createSong'

function setup() {
  const repo = new InMemorySongRepository()
  const ids = new FakeIdGenerator()
  const clock = new FakeClock(1_000)
  const createSong = createCreateSong({ repo, ids, clock })
  return { repo, ids, clock, createSong }
}

describe('createSong', () => {
  it('parses lyrics, assigns IDs/timestamps, and persists the song', async () => {
    const { repo, createSong } = setup()

    const song = await createSong({ title: '  喜帖街  ', lyricsText: '第一句\r\n\r\n第二句' })

    expect(song.title).toBe('喜帖街')
    expect(song.lyricsText).toBe('第一句\r\n\r\n第二句')
    expect(song.lines).toEqual([
      { id: 'id-1', index: 0, text: '第一句' },
      { id: 'id-2', index: 1, text: '第二句' },
    ])
    expect(song.id).toBe('id-3')
    expect(song.createdAt).toBe(1_000)
    expect(song.updatedAt).toBe(1_000)
    await expect(repo.getSong(song.id)).resolves.toEqual(song)
  })

  it('rejects an empty title', async () => {
    const { repo, createSong } = setup()

    await expect(createSong({ title: '   ', lyricsText: '第一句' })).rejects.toBeInstanceOf(ValidationError)
    await expect(repo.listSongs()).resolves.toEqual([])
  })

  it('creates a title-only song without lyric lines', async () => {
    const { createSong } = setup()

    const song = await createSong({ title: '测试', lyricsText: '   ' })
    expect(song.lines).toEqual([])
    expect(song.lyricsText).toBe('')
  })
})
