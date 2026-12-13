import type { PickedAudioFile } from '@domain'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { FakeDictionary } from '../../test/fakes/FakeDictionary'
import { createTestServices } from '../../test/fakes/testServices'
import { ServicesProvider } from '../providers/ServicesProvider'
import { ReferenceTrackPage } from './ReferenceTrackPage'
import { SongPage } from './SongPage'
import { SongWorkspaceLayout } from './SongWorkspaceLayout'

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

function audioFile(): PickedAudioFile {
  return {
    fileName: 'reference.mp3',
    mimeType: 'audio/mpeg',
    bytes: new Uint8Array([1, 2, 3, 4]).buffer,
    sizeBytes: 4,
  }
}

describe('SongWorkspaceLayout', () => {
  it('keeps reference playback alive when switching to 逐句跟读', async () => {
    const services = createTestServices(dictionary())
    const song = await services.createSong({
      title: '测试歌曲',
      lyricsText: '銀行\n行走',
    })
    await services.importReferenceTrack({
      songId: song.id,
      audio: audioFile(),
      lrcText: '[00:01.00]銀行\n[00:03.00]行走',
    })
    const user = userEvent.setup()

    render(
      <ServicesProvider services={services}>
        <MemoryRouter initialEntries={[`/songs/${song.id}/reference`]}>
          <Routes>
            <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
              <Route index element={<SongPage />} />
              <Route path="reference" element={<ReferenceTrackPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ServicesProvider>,
    )

    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(await screen.findByRole('button', { name: '播放原曲' }))
    await waitFor(() => expect(services.referencePlayer.getState()).toBe('playing'))

    await user.click(screen.getByRole('link', { name: '逐句跟读' }))

    const mini = await screen.findByRole('group', { name: '原曲后台播放' })
    expect(services.referencePlayer.getState()).toBe('playing')
    await user.click(within(mini).getByRole('button', { name: '暂停原曲' }))
    expect(services.referencePlayer.getState()).toBe('paused')

    await user.click(within(mini).getByRole('button', { name: '停止原曲' }))
    expect(services.referencePlayer.getState()).toBe('idle')
    await waitFor(() =>
      expect(screen.queryByRole('group', { name: '原曲后台播放' })).not.toBeInTheDocument(),
    )
  })

  it('stops the background reference before study standard playback', async () => {
    const services = createTestServices(dictionary())
    const song = await services.createSong({
      title: '测试歌曲',
      lyricsText: '銀行\n行走',
    })
    await services.importReferenceTrack({
      songId: song.id,
      audio: audioFile(),
      lrcText: '[00:01.00]銀行\n[00:03.00]行走',
    })
    const user = userEvent.setup()

    render(
      <ServicesProvider services={services}>
        <MemoryRouter initialEntries={[`/songs/${song.id}/reference`]}>
          <Routes>
            <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
              <Route index element={<SongPage />} />
              <Route path="reference" element={<ReferenceTrackPage />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ServicesProvider>,
    )

    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(await screen.findByRole('button', { name: '播放原曲' }))
    await waitFor(() => expect(services.referencePlayer.getState()).toBe('playing'))
    await user.click(screen.getByRole('link', { name: '逐句跟读' }))
    await screen.findByRole('heading', { name: '测试歌曲' })

    const standardButtons = await screen.findAllByRole('button', {
      name: '播放整行标准读音',
    })
    await user.click(standardButtons[0])

    expect(services.referencePlayer.getState()).toBe('idle')
    await waitFor(() => expect(services.player.getState()).toBe('playing'))
  })
})
