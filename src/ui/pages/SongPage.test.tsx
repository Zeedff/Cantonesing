import type { AppServices } from '@application'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { FakeDictionary } from '../../test/fakes/FakeDictionary'
import { createTestServices } from '../../test/fakes/testServices'
import { ServicesProvider } from '../providers/ServicesProvider'
import { SongPage } from './SongPage'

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

function renderSong(services: AppServices, songId: string) {
  return render(
    <ServicesProvider services={services}>
      <MemoryRouter initialEntries={[`/songs/${songId}`]}>
        <Routes>
          <Route path="/songs/:songId" element={<SongPage />} />
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  )
}

describe('SongPage', () => {
  it('renders annotated lines and supports a line recording round trip', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderSong(services, songId)

    expect(await screen.findByRole('heading', { name: '测试歌曲' })).toBeInTheDocument()
    expect(
      await screen.findByRole('button', { name: '播放「銀」的读音 ngan4' }),
    ).toBeInTheDocument()
    expect(screen.getByText('已录 0 / 2 句')).toBeInTheDocument()
    expect(screen.getByText('第一次录音前')).toBeInTheDocument()
    expect(screen.getByText('整段录制')).toBeInTheDocument()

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
    await user.click(await screen.findByRole('button', { name: '停止' }))

    expect(await screen.findByText('已录 1 / 2 句')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '回放录音' })).toBeInTheDocument()
    expect(screen.queryByText('第一次录音前')).not.toBeInTheDocument()
  })

  it('saves Azure settings and uses natural line playback when configured', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderSong(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })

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

  it('records, plays, re-records, and deletes a full passage', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderSong(services, songId)
    await screen.findByRole('heading', { name: '测试歌曲' })

    const fullSection = screen.getByRole('region', { name: '整段录制' })
    await user.click(within(fullSection).getByRole('button', { name: '开始整段录音' }))
    expect(services.recorderFake.lastOptions?.maxDurationMs).toBe(600_000)

    await user.click(within(fullSection).getByRole('button', { name: '停止录制' }))
    expect(
      await within(fullSection).findByRole('button', { name: '回放整段录音' }),
    ).toBeInTheDocument()
    expect(screen.getByText('已录 0 / 2 句')).toBeInTheDocument()

    await user.click(within(fullSection).getByRole('button', { name: '回放整段录音' }))
    expect(
      await within(fullSection).findByRole('button', { name: '暂停整段录音' }),
    ).toBeInTheDocument()

    await user.click(within(fullSection).getByRole('button', { name: '重新录制整段' }))
    await user.click(screen.getByRole('button', { name: '开始重录' }))
    await user.click(await within(fullSection).findByRole('button', { name: '停止录制' }))
    expect(
      await within(fullSection).findByRole('button', { name: '回放整段录音' }),
    ).toBeInTheDocument()

    await user.click(within(fullSection).getByRole('button', { name: '删除整段录音' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: '删除录音' }))
    expect(
      await within(fullSection).findByRole('button', { name: '开始整段录音' }),
    ).toBeInTheDocument()
  })
})
