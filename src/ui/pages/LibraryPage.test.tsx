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

  it('leads with the title and only shows recording progress for songs with lyrics', async () => {
    const services = createTestServices()
    await services.createSong({ title: '两句歌曲', lyricsText: '第一句\n第二句' })
    await services.createSong({ title: '只有歌名', lyricsText: '' })
    renderLibrary(services)

    const title = await screen.findByRole('heading', { name: '两句歌曲' })
    const song = within(title.closest('article')!)
    expect(title).toAppearBefore(song.getByText(/更新于/))
    expect(song.getByText('已录 0 / 2 句')).toBeVisible()
    expect(song.getByRole('progressbar')).toHaveAccessibleName('两句歌曲：已录 0 / 2 句')
    const empty = within(screen.getByRole('heading', { name: '只有歌名' }).closest('article')!)
    expect(empty.queryByRole('progressbar')).not.toBeInTheDocument()
    expect(empty.getByText(/待录入歌词/)).toBeVisible()
  })

  it('keeps the song and its practice entry after cancelling deletion', async () => {
    const user = userEvent.setup()
    const services = createTestServices()
    const song = await services.createSong({ title: '测试歌曲', lyricsText: '第一句' })
    renderLibrary(services)

    await user.click(await screen.findByRole('button', { name: '删除歌曲 测试歌曲' }))
    const dialog = within(screen.getByRole('dialog', { name: '删除「测试歌曲」？' }))
    expect(dialog.getByText(/所有录音/)).toBeVisible()
    await user.click(dialog.getByRole('button', { name: '取消' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: '进入练习：测试歌曲' })).toHaveAttribute(
      'href', `/songs/${song.id}`,
    )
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

  it('keeps contact and version visible while expanding and closing the about details', async () => {
    const user = userEvent.setup()
    renderLibrary()

    await screen.findByText('还没有歌曲')
    const footer = within(screen.getByRole('contentinfo'))
    const version = footer.getByText(`CantoneSing ${APP_VERSION}`)
    const toggle = footer.getByText('关于与隐私')
    const email = footer.getByRole('link', { name: 'fanwenjier@163.com' })
    const license = footer.getByText('MIT 许可')
    expect(version).toBeVisible()
    expect(email).toBeVisible()
    expect(license).not.toBeVisible()

    await user.click(toggle)
    expect(license).toBeVisible()
    expect(footer.getByText('录音只保存在本机，不会上传。')).toBeVisible()
    expect(footer.getByText('CanCLID ToJyutping')).toBeVisible()
    expect(footer.getByText('Rime-Cantonese')).toBeVisible()
    expect(screen.getByRole('link', { name: '源码' })).toHaveAttribute('href', GITHUB_REPO_URL)
    expect(screen.getByRole('link', { name: '隐私' })).toHaveAttribute(
      'href',
      PRIVACY_POLICY_URL,
    )

    await user.click(toggle)
    expect(license).not.toBeVisible()
    expect(version).toBeVisible()
    expect(email).toBeVisible()
    expect(footer.getByText('Zeed')).toBeVisible()
  })

  it.each([false, true])('shows the author and email in the footer (has songs: %s)', async (hasSongs) => {
    const services = createTestServices()
    if (hasSongs) await services.createSong({ title: '测试歌曲', lyricsText: '第一句' })
    renderLibrary(services)
    await screen.findByText(hasSongs ? '测试歌曲' : '还没有歌曲')

    const footer = within(screen.getByRole('contentinfo'))
    const author = footer.getByText('Author:')
    expect(author).toBeVisible()
    expect(author).toHaveTextContent('Author: Zeed')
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
