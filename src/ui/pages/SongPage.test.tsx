import type { AppServices } from '@application'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { FakeDictionary } from '../../test/fakes/FakeDictionary'
import { createTestServices } from '../../test/fakes/testServices'
import { ServicesProvider } from '../providers/ServicesProvider'
import { setCachedStudyView } from '../state/workspaceCache'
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

async function seedSong(services: AppServices): Promise<string> {
  const song = await services.createSong({ title: '测试歌曲', lyricsText: '銀行\n行走' })
  return song.id
}

async function seedEmptySong(services: AppServices): Promise<string> {
  const song = await services.createSong({ title: '测试歌曲' })
  return song.id
}

function renderSong(services: AppServices, songId: string) {
  return render(
    <ServicesProvider services={services}>
      <MemoryRouter initialEntries={[`/songs/${songId}`]}>
        <Routes>
          <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
            <Route index element={<SongPage />} />
            <Route path="reference" element={<div>Reference page stub</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  )
}

describe('SongPage', () => {
  it('keeps the workspace header while loading after a mode switch', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const originalGetStudyView = services.getStudyView
    services.getStudyView = () => new Promise<never>(() => {})

    try {
      render(
        <ServicesProvider services={services}>
          <MemoryRouter
            initialEntries={[
              {
                pathname: `/songs/${songId}`,
                state: {
                  songTitle: '测试歌曲',
                  recordedLineCount: 3,
                  totalLineCount: 10,
                  recordingCount: 2,
                },
              },
            ]}
          >
            <Routes>
              <Route path="/songs/:songId" element={<SongWorkspaceLayout />}>
                <Route index element={<SongPage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </ServicesProvider>,
      )

      expect(screen.getByRole('heading', { name: '测试歌曲' })).toBeInTheDocument()
      expect(screen.getByText('已录 3 / 10 句')).toBeInTheDocument()
      expect(screen.getByRole('link', { name: '逐句跟读' })).toHaveAttribute(
        'aria-current',
        'page',
      )
    } finally {
      services.getStudyView = originalGetStudyView
    }
  })

  it('renders cached workspace data without reading the song again', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const view = await services.getStudyView(songId)
    setCachedStudyView(songId, view)
    const getStudyView = vi.spyOn(services, 'getStudyView')

    renderSong(services, songId)

    expect(await screen.findByRole('heading', { name: '测试歌曲' })).toBeInTheDocument()
    expect(getStudyView).not.toHaveBeenCalled()
  })

  it('adds lyrics manually to a title-only song', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedEmptySong(services)
    const user = userEvent.setup()

    renderSong(services, songId)

    expect(await screen.findByText('还没有歌词')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '录入歌词' }))
    await user.type(within(screen.getByRole('dialog')).getByLabelText('歌词'), '銀行\n行走')
    await user.click(screen.getByRole('button', { name: '保存歌词' }))

    expect(await screen.findByRole('article', { name: '第 1 句' })).toBeInTheDocument()
    expect(screen.getByRole('article', { name: '第 2 句' })).toBeInTheDocument()
  })

  it('edits existing lyrics from the workspace menu', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderSong(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    await user.click(screen.getByRole('button', { name: '编辑歌词' }))
    const dialog = screen.getByRole('dialog')
    const textarea = within(dialog).getByLabelText('歌词')
    await user.clear(textarea)
    await user.type(textarea, '行走')
    await user.click(within(dialog).getByRole('button', { name: '保存歌词' }))

    expect(await screen.findByRole('article', { name: '第 1 句' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: '第 2 句' })).not.toBeInTheDocument()
  })

  it('keeps permission guidance dismissible and groups actions below the text', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()
    renderSong(services, songId)

    const line = within(await screen.findByRole('article', { name: '第 1 句' }))
    const notice = screen.getByRole('complementary', { name: '录音权限说明' })
    expect(notice).toHaveTextContent('需麦克风权限，录音仅存本机')
    await user.click(within(notice).getByRole('button', { name: '知道了' }))
    expect(notice).not.toBeInTheDocument()

    const actions = line.getByRole('group', { name: '本句操作' })
    const lyrics = line.getByRole('group', { name: '第 1 句歌词逐字发音' })
    expect(lyrics.compareDocumentPosition(actions) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    const controls = within(actions)
    const [standard, record] = controls.getAllByRole('button')
    expect(standard).toHaveTextContent('标准')
    expect(record).toHaveAccessibleName('录音')
    await user.click(record)
    const stop = await controls.findByRole('button', { name: '停止' })
    expect(standard).toBeDisabled()
    expect(controls.getByRole('img', { name: '麦克风输入电平' })).toBeInTheDocument()
    await user.click(stop)
    const play = await controls.findByRole('button', { name: '回放录音' })
    expect(play).toHaveTextContent(/\d+:\d+/)
    expect(controls.getAllByRole('button')).toEqual([
      standard,
      controls.getByRole('button', { name: '重录' }),
      play,
      controls.getByRole('button', { name: '删除这句录音' }),
    ])
  })

  it('renders annotated lines and supports a line recording round trip', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderSong(services, songId)

    expect(await screen.findByRole('heading', { name: '测试歌曲' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '逐句跟读' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('link', { name: '原曲跟唱' })).toHaveAttribute(
      'href',
      `/songs/${songId}/reference`,
    )
    await waitFor(() => expect(document.title).toContain('逐句跟读'))
    expect(
      await screen.findByRole('button', { name: '播放「銀」的读音 ngan4' }),
    ).toBeInTheDocument()
    expect(screen.getByText('已录 0 / 2 句')).toBeInTheDocument()
    expect(screen.getByText('第一次录音前')).toBeInTheDocument()
    expect(screen.queryByText('整段录制')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    expect(
      screen.getByRole('button', { name: /清除本歌全部录音/ }),
    ).toBeDisabled()
    await user.click(screen.getByRole('button', { name: '更多操作' }))

    const lineButtons = await screen.findAllByRole('button', { name: '播放整行标准读音' })
    await user.click(lineButtons[0])
    expect(services.pronunciationSource.targets.at(-1)).toMatchObject({
      kind: 'line',
      syllables: ['ngan4', 'hong4'],
    })
    expect(await screen.findByRole('button', { name: '暂停整行标准读音' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '播放「銀」的读音 ngan4' }))
    expect(services.pronunciationSource.targets.at(-1)).toMatchObject({
      kind: 'character',
      char: '銀',
      reading: 'ngan4',
    })

    const recordButtons = await screen.findAllByRole('button', { name: '录音' })
    await user.click(recordButtons[0])
    expect(screen.getByRole('link', { name: '原曲跟唱' })).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    await user.click(await screen.findByRole('button', { name: '停止' }))

    expect(await screen.findByText('已录 1 / 2 句')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '回放录音' })).toBeInTheDocument()
    expect(screen.queryByText('第一次录音前')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '更多操作' }))
    const clear = screen.getByRole('button', { name: /清除本歌全部录音/ })
    expect(clear).toBeEnabled()
    await user.click(clear)
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/包括逐句录音、整段跟唱和旧版整段录音/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: '清除全部录音' }))

    expect(await screen.findByText('已录 0 / 2 句')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '回放录音' })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '更多操作' }))
    expect(
      screen.getByRole('button', { name: /清除本歌全部录音/ }),
    ).toBeDisabled()
    expect(await screen.findByText(/已清除本歌全部录音/)).toBeInTheDocument()
  })

  it('skips the reference lead-in when replaying a synced line take', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const study = await services.getStudyView(songId)
    await services.saveLineRecording({
      songId,
      lineId: study.song.lines[0].id,
      clip: {
        bytes: new Uint8Array([1, 2, 3]).buffer,
        mimeType: 'audio/webm;codecs=opus',
        durationMs: 5_000,
        sampleRate: 48000,
        channelCount: 1,
      },
      referenceSync: { startMs: 1_000, vocalSkipMs: 1_800, referenceTrackUpdatedAt: 1 },
    })
    const user = userEvent.setup()

    renderSong(services, songId)
    await screen.findByText('已录 1 / 2 句')
    expect(screen.getByText('0:03')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '回放录音' }))

    expect(services.player.lastStartAtMs).toBe(1_800)
  })

  it('saves Azure settings and uses natural line playback when configured', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderSong(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })

    await user.click(screen.getByRole('button', { name: '更多操作' }))
    await user.click(screen.getByRole('button', { name: '发音设置' }))
    await user.type(screen.getByLabelText('Azure Speech key'), 'test-key')
    await user.selectOptions(screen.getByLabelText(/整行自然语音音色/), 'zh-HK-WanLungNeural')
    await user.selectOptions(screen.getByLabelText('标准发音语速'), '1.15')
    await user.click(screen.getByRole('button', { name: '保存设置' }))

    expect(services.speechSettingsStore.settings).toMatchObject({
      azureKey: 'test-key',
      azureVoiceId: 'zh-HK-WanLungNeural',
      pronunciationRate: 1.15,
    })

    const lineButtons = await screen.findAllByRole('button', { name: '播放整行标准读音' })
    await user.click(lineButtons[0])

    expect(services.naturalPronunciationSource.targets).toHaveLength(1)
    expect(services.player.lastRate).toBe(1.15)
  })

})
