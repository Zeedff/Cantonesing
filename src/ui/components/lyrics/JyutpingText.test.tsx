import { annotateLine } from '@domain'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { JyutpingText } from './JyutpingText'

describe('JyutpingText', () => {
  it('renders ruby annotations and tone digits', () => {
    const line = annotateLine('你好，', [
      { char: '你', reading: 'nei5' },
      { char: '好', reading: 'hou2' },
      { char: '，', reading: null },
    ])

    const { container } = render(<JyutpingText line={line} />)

    expect(container.querySelectorAll('ruby')).toHaveLength(2)
    expect(container.querySelectorAll('rt')).toHaveLength(2)
    expect(container.textContent).toContain('nei5')
    expect(container.textContent).toContain('hou2')
    expect(screen.getByText(/粤拼：nei5 hou2/)).toBeInTheDocument()
  })

  it('marks unknown characters without throwing', () => {
    const line = annotateLine('𠮷', [{ char: '𠮷', reading: null }])

    const { container } = render(<JyutpingText line={line} />)

    expect(container.textContent).toContain('?')
    expect(container.querySelectorAll('ruby')).toHaveLength(1)
  })
})
