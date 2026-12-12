import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createTestServices } from '../../test/fakes/testServices'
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
  it('offers 逐句跟读 and 原曲跟唱 as peer entries on each song card', async () => {
    const services = createTestServices()
    const song = await services.createSong({ title: '测试歌曲', lyricsText: '第一句' })
    renderLibrary(services)

    const study = await screen.findByRole('link', { name: '逐句跟读：测试歌曲' })
    const reference = screen.getByRole('link', { name: '原曲跟唱：测试歌曲' })
    expect(study).toHaveAttribute('href', `/songs/${song.id}`)
    expect(reference).toHaveAttribute('href', `/songs/${song.id}/reference`)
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
