import { describe, expect, it } from 'vitest'
import type { Recording, Song } from '@domain'
import { InMemorySongRepository } from '../../test/fakes/InMemorySongRepository'
import { createListSongSummaries } from './listSongSummaries'

function song(overrides: Partial<Song>): Song {
  return {
    id: 'song-1',
    title: '歌曲一',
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

function recording(overrides: Partial<Recording>): Recording {
  return {
    id: 'recording-1',
    songId: 'song-1',
    kind: 'user',
    scope: { kind: 'line', lineId: 'line-1' },
    bytes: new ArrayBuffer(2),
    mimeType: 'audio/webm',
    durationMs: 500,
    sampleRate: 48000,
    channelCount: 1,
    sizeBytes: 2,
    createdAt: 200,
    updatedAt: 200,
    schemaVersion: 1,
    ...overrides,
  }
}

describe('listSongSummaries', () => {
  it('counts only user line recordings and preserves repository order', async () => {
    const repo = new InMemorySongRepository()
    await repo.saveSong(song({ id: 'song-1', updatedAt: 100 }))
    await repo.saveSong(
      song({
        id: 'song-2',
        title: '歌曲二',
        updatedAt: 300,
        lines: [{ id: 'line-3', index: 0, text: '第三句' }],
      }),
    )

    await repo.replaceRecording(recording({ id: 'r1' }))
    await repo.replaceRecording(recording({ id: 'r2', kind: 'reference', scope: { kind: 'line', lineId: 'line-2' } }))
    await repo.replaceRecording(recording({ id: 'r3', songId: 'song-2', scope: { kind: 'full' } }))

    const summaries = await createListSongSummaries({ repo })()

    expect(summaries.map((summary) => summary.id)).toEqual(['song-2', 'song-1'])
    expect(summaries[0]).toMatchObject({ lineCount: 1, recordedLineCount: 0 })
    expect(summaries[1]).toMatchObject({ lineCount: 2, recordedLineCount: 1 })
  })
})
