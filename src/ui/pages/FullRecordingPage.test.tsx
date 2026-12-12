import type { AppServices } from '@application'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { FakeDictionary } from '../../test/fakes/FakeDictionary'
import { createTestServices } from '../../test/fakes/testServices'
import { ServicesProvider } from '../providers/ServicesProvider'
import { FullRecordingPage } from './FullRecordingPage'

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

function renderPage(services: AppServices, songId: string) {
  return render(
    <ServicesProvider services={services}>
      <MemoryRouter initialEntries={[`/songs/${songId}/full-recording`]}>
        <Routes>
          <Route path="/songs/:songId/full-recording" element={<FullRecordingPage />} />
          <Route path="/songs/:songId" element={<div>Song page stub</div>} />
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  )
}

describe('FullRecordingPage', () => {
  it('shows all annotated lyrics and records, plays, re-records, and deletes the full passage', async () => {
    const services = createTestServices(dictionary())
    const songId = await seedSong(services)
    const user = userEvent.setup()

    renderPage(services, songId)

    expect(await screen.findByRole('heading', { name: '整段录制' })).toBeInTheDocument()
    expect(screen.getByText(/粤拼：ngan4 hong4/)).toBeInTheDocument()
    expect(screen.getByText(/粤拼：hang4 zau2/)).toBeInTheDocument()

    const bar = screen.getByRole('group', { name: '整段录音控制' })
    await user.click(within(bar).getByRole('button', { name: '开始整段录音' }))
    expect(services.recorderFake.lastOptions?.maxDurationMs).toBe(300_000)

    await user.click(within(bar).getByRole('button', { name: '停止录制' }))
    expect(await within(bar).findByRole('button', { name: '回放整段录音' })).toBeInTheDocument()

    await user.click(within(bar).getByRole('button', { name: '回放整段录音' }))
    expect(await within(bar).findByRole('button', { name: '暂停整段录音' })).toBeInTheDocument()

    await user.click(within(bar).getByRole('button', { name: '导出整段录音' }))
    expect(services.fileSaver.saved).toHaveLength(1)
    expect(services.fileSaver.saved[0]).toMatchObject({
      name: '测试歌曲-整段录音.webm',
      mimeType: 'audio/webm;codecs=opus',
    })
    expect(await screen.findByText(/已开始下载：测试歌曲-整段录音\.webm/)).toBeInTheDocument()

    await user.click(within(bar).getByRole('button', { name: '重新录制整段' }))
    await user.click(screen.getByRole('button', { name: '开始重录' }))
    await user.click(await within(bar).findByRole('button', { name: '停止录制' }))
    expect(await within(bar).findByRole('button', { name: '回放整段录音' })).toBeInTheDocument()

    await user.click(within(bar).getByRole('button', { name: '删除整段录音' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: '删除录音' }))
    expect(await within(bar).findByRole('button', { name: '开始整段录音' })).toBeInTheDocument()
  })
})
