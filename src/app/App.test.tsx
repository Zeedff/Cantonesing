import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { createTestServices } from '../test/fakes/testServices'
import App from './App'

describe('App', () => {
  it('renders the library shell', async () => {
    render(<App services={createTestServices()} />)

    expect(screen.getByText('CantoneSing')).toBeInTheDocument()
    expect(await screen.findByText('还没有歌曲')).toBeInTheDocument()
  })
})
