import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ProductDescriptionContent } from './product-description-content'

describe('ProductDescriptionContent', () => {
  it('renders sanitized rich HTML with headings, lists, and secure links', () => {
    render(
      <ProductDescriptionContent
        content={
          '<h2>License Details</h2><p>Includes <strong>lifetime</strong> activation.</p><ul><li>1 PC</li><li>Official updates</li></ul><a href="https://microsoft.com" target="_blank">Learn more</a>'
        }
      />,
    )

    expect(screen.getByRole('heading', { level: 2, name: 'License Details' })).toBeInTheDocument()
    expect(screen.getByText('lifetime').tagName).toBe('STRONG')
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(2)

    const link = screen.getByRole('link', { name: 'Learn more' })
    expect(link).toHaveAttribute('href', 'https://microsoft.com')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('strips XSS payloads and unsafe URIs', () => {
    const { container } = render(
      <ProductDescriptionContent
        content={
          '<p>Safe text</p><script>alert(1)</script><img src="x" onerror="alert(1)" /><a href="javascript:alert(1)">Bad link</a>'
        }
      />,
    )

    expect(screen.getByText('Safe text')).toBeInTheDocument()
    expect(container.querySelector('script')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
    const anchor = container.querySelector('a')
    expect(anchor).not.toHaveAttribute('href')
  })

  it('renders legacy plain text descriptions with line breaks', () => {
    const { container } = render(
      <ProductDescriptionContent content={'First line\nSecond line\n\nSecond paragraph'} />,
    )

    expect(container.querySelectorAll('p')).toHaveLength(2)
    expect(container.querySelector('br')).not.toBeNull()
    expect(container.textContent).toContain('First line')
    expect(container.textContent).toContain('Second paragraph')
  })

  it('renders nothing for null, empty, or empty-paragraph inputs', () => {
    const { container, rerender } = render(<ProductDescriptionContent content={null} />)
    expect(container.firstChild).toBeNull()

    rerender(<ProductDescriptionContent content="<p></p>" />)
    expect(container.firstChild).toBeNull()

    rerender(<ProductDescriptionContent content="<p><br></p>" />)
    expect(container.firstChild).toBeNull()
  })

  it('renders Arabic RTL content accurately', () => {
    render(
      <div dir="rtl" lang="ar">
        <ProductDescriptionContent content="<p>مفتاح ترخيص <strong>أصلي</strong> 100%</p>" />
      </div>,
    )

    expect(screen.getByText('أصلي').tagName).toBe('STRONG')
    expect(screen.getByText(/100%/)).toBeInTheDocument()
  })
})
