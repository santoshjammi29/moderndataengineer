import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Breadcrumbs } from '@/components/layout/breadcrumbs'

let mockPathname = '/'
let mockSearchParams = new URLSearchParams()

vi.mock('next/navigation', () => ({
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}))

vi.mock('next/link', () => ({
  default: ({ href, children, prefetch: _prefetch, ...props }: { href: string; children: React.ReactNode; prefetch?: boolean; [key: string]: unknown }) => (
    <a href={href} {...props}>{children}</a>
  ),
}))

describe('Breadcrumbs Component', () => {
  beforeEach(() => {
    mockPathname = '/'
    mockSearchParams = new URLSearchParams()
  })

  it('renders nothing on root page without query parameters', () => {
    mockPathname = '/'
    mockSearchParams = new URLSearchParams()
    const { container } = render(<Breadcrumbs />)
    expect(container.firstChild).toBeNull()
  })

  it('renders tab title on spark lab when ?tab=simulator', () => {
    mockPathname = '/spark-engine'
    mockSearchParams = new URLSearchParams('tab=simulator')
    render(<Breadcrumbs />)
    expect(screen.getByText('Apache Spark Lab')).toBeDefined()
    expect(screen.getByText('Simulator')).toBeDefined()
  })

  it('renders Back to map link when arriving from mindmap', () => {
    mockPathname = '/architecture'
    mockSearchParams = new URLSearchParams('card=arch-spec-0001&from=mindmap&concept=spark-aqe')
    render(<Breadcrumbs />)
    expect(screen.getByText('System Scenarios')).toBeDefined()
    expect(screen.getByText('arch-spec-0001')).toBeDefined()
    const backLink = screen.getByRole('link', { name: /Back to map/i })
    expect(backLink.getAttribute('href')).toBe('/concepts?view=mindmap&concept=spark-aqe')
  })

  it('marks the active last breadcrumb with aria-current="page"', () => {
    mockPathname = '/architecture'
    mockSearchParams = new URLSearchParams('card=arch-spec-0001')
    render(<Breadcrumbs />)
    const activeEl = screen.getByText('arch-spec-0001')
    expect(activeEl.getAttribute('aria-current')).toBe('page')
  })
})
