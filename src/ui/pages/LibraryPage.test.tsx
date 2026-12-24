import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createTestServices } from '../../test/fakes/testServices'
import { APP_VERSION, GITHUB_REPO_URL, PRIVACY_POLICY_URL } from '../lib/appInfo'
import { ServicesProvider } from '../providers/ServicesProvider'
import { LibraryPage } from './LibraryPage'

function renderLibrary(services = createTestServices()) {
  return render(
    <ServicesProvider services={services}>
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<LibraryPage />} />
          <Route path="/songs/:songId" element={<div>Song page stub</div>} />
          <Route path="/songs/:songId/reference" element={<div>Reference page stub</div>} />
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  )
}

describe('LibraryPage', () => {
  it('offers one 进入练习 entry per song card', async () => {
    const services = createTestServices()
    const song = await services.createSong({ title: '测试歌曲', lyricsText: '第一句' })
    renderLibrary(services)

    const entry = await screen.findByRole('link', { name: '进入练习：测试歌曲' })
    expect(entry).toHaveAttribute('href', `/songs/${song.id}`)
    expect(screen.queryByRole('link', { name: /逐句跟读/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /原曲跟唱/ })).not.toBeInTheDocument()
  })

  it('creates a title-only song without asking for lyrics', async () => {
    const user = userEvent.setup()
    renderLibrary()

    await user.click(await screen.findByRole('button', { name: '新建歌曲' }))
    expect(screen.queryByLabelText('歌词')).not.toBeInTheDocument()
    await user.type(screen.getByLabelText('歌曲标题'), '只有标题')
    await user.click(screen.getByRole('button', { name: '创建并开始学习' }))

    expect(await screen.findByText('Song page stub')).toBeInTheDocument()
  })

  it('shows the version, source, and privacy links in the footer', async () => {
    renderLibrary()

    expect(await screen.findByText(`CantoneSing ${APP_VERSION}`)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '源码' })).toHaveAttribute('href', GITHUB_REPO_URL)
    expect(screen.getByRole('link', { name: '隐私' })).toHaveAttribute(
      'href',
      PRIVACY_POLICY_URL,
    )
  })

  it.each([false, true])('shows the author and email in the footer (has songs: %s)', async (hasSongs) => {
    const services = createTestServices()
    if (hasSongs) await services.createSong({ title: '测试歌曲', lyricsText: '第一句' })
    renderLibrary(services)
    await screen.findByText(hasSongs ? '测试歌曲' : '还没有歌曲')

    const footer = within(screen.getByRole('contentinfo'))
    expect(footer.getByText('Author: Zeed')).toBeVisible()
    const email = footer.getByRole('link', { name: 'fanwenjier@163.com' })
    expect(footer.getByText('Email:')).toContainElement(email)
    expect(email).toHaveAttribute('href', 'mailto:fanwenjier@163.com')
  })

  it('shows the empty state and creates a sample song', async () => {
    const user = userEvent.setup()
    renderLibrary()

    expect(await screen.findByText('还没有歌曲')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '使用示例歌词' }))
    expect(await screen.findByDisplayValue('示例：日常粵語')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '创建并开始学习' }))

    expect(await screen.findByText('Song page stub')).toBeInTheDocument()
  })
})
