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
        </Routes>
      </MemoryRouter>
    </ServicesProvider>,
  )
}

describe('LibraryPage', () => {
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
