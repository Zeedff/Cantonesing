import { describe, expect, it } from 'vitest'
import type { Recording, Song } from '@domain'
import { NotFoundError } from '@domain'
import { FakeDictionary } from '../../test/fakes/FakeDictionary'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { createGetStudyView } from './getStudyView'

const song: Song = {
  id: 'song-1',
  title: '测试歌曲',
  lyricsText: '銀行\n行走',
  lines: [
    { id: 'line-1', index: 0, text: '銀行' },
    { id: 'line-2', index: 1, text: '行走' },
  ],
  createdAt: 1,
  updatedAt: 1,
}

function clipFor(lineId: string): Recording {
  return {
    id: `recording-${lineId}`,
    songId: song.id,
    kind: 'user',
    scope: { kind: 'line', lineId },
    bytes: new ArrayBuffer(4),
    mimeType: 'audio/webm;codecs=opus',
    durationMs: 1200,
    sampleRate: 48000,
    channelCount: 1,
    sizeBytes: 4,
    createdAt: 2,
    updatedAt: 2,
    schemaVersion: 1,
  }
}

function dictionary(): FakeDictionary {
  return new FakeDictionary()
    .set('銀行', [
      { char: '銀', reading: 'ngan4' },
      { char: '行', reading: 'hong4' },
    ])
    .set('行走', [
      { char: '行', reading: 'hang4' },
      { char: '走', reading: 'zau2' },
    ])
}

describe('getStudyView', () => {
  it('annotates every line and counts recorded lines', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song)
    await repo.replaceRecording(clipFor('line-1'))

    const view = await createGetStudyView({ repo, dictionary: dictionary() })(song.id)

    expect(view.totalLineCount).toBe(2)
    expect(view.recordedLineCount).toBe(1)
    expect(view.lines[0].annotation.chars.map((char) => char.reading)).toEqual(['ngan4', 'hong4'])
    expect(view.lines[1].annotation.chars.map((char) => char.reading)).toEqual(['hang4', 'zau2'])
    expect(view.recordings).toHaveLength(1)
    expect(view.hasReferenceTrack).toBe(false)
  })

  it('does not count reference recordings as user recordings', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song)
    await repo.replaceRecording({ ...clipFor('line-1'), kind: 'reference' })

    const view = await createGetStudyView({ repo, dictionary: dictionary() })(song.id)

    expect(view.recordedLineCount).toBe(0)
  })

  it('returns a reference-full take without counting it as a recorded line', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song)
    await repo.replaceRecording({
      ...clipFor('line-1'),
      id: 'reference-full-1',
      scope: { kind: 'reference-full' },
      referenceSync: { startMs: 0, vocalSkipMs: 120, referenceTrackUpdatedAt: 1 },
    })

    const view = await createGetStudyView({ repo, dictionary: dictionary() })(song.id)

    expect(view.recordedLineCount).toBe(0)
    expect(view.recordings).toHaveLength(1)
    expect(view.recordings[0].scope).toEqual({ kind: 'reference-full' })
  })

  it('counts a reference-recorded line because it is the same line recording', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song)
    await repo.replaceRecording({
      ...clipFor('line-1'),
      referenceSync: { startMs: 1000, vocalSkipMs: 80, referenceTrackUpdatedAt: 1 },
    })

    const view = await createGetStudyView({ repo, dictionary: dictionary() })(song.id)

    expect(view.recordedLineCount).toBe(1)
    expect(view.recordings[0].referenceSync).toMatchObject({ startMs: 1000, vocalSkipMs: 80 })
  })

  it('returns a full user recording without counting it as a recorded line', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song)
    await repo.replaceRecording({
      ...clipFor('line-1'),
      id: 'full-1',
      scope: { kind: 'full' },
    })

    const view = await createGetStudyView({ repo, dictionary: dictionary() })(song.id)

    expect(view.recordedLineCount).toBe(0)
    expect(view.recordings).toHaveLength(1)
    expect(view.recordings[0].scope).toEqual({ kind: 'full' })
  })

  it('reports whether a reference track exists without loading its bytes', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song)
    await repo.putReferenceTrack({
      songId: song.id,
      bytes: new ArrayBuffer(1),
      mimeType: 'audio/mpeg',
      fileName: 'reference.mp3',
      durationMs: null,
      sizeBytes: 1,
      lineTimings: [],
      unmatchedLrcCount: 0,
      createdAt: 1,
      updatedAt: 1,
      schemaVersion: 2,
    })

    const view = await createGetStudyView({ repo, dictionary: dictionary() })(song.id)

    expect(view.hasReferenceTrack).toBe(true)
    expect('bytes' in view).toBe(false)
  })

  it('throws a typed error for an unknown song', async () => {
    const repo = new InMemorySongRepository()

    await expect(createGetStudyView({ repo, dictionary: dictionary() })('missing')).rejects.toBeInstanceOf(
      NotFoundError,
    )
  })
})
