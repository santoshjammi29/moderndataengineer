import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { CommandPaletteModal } from '@/components/command-palette-modal';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
}));

vi.mock('next-themes', () => ({
  useTheme: () => ({ setTheme: vi.fn(), theme: 'dark' }),
}));

vi.mock('@/components/theme/text-size-provider', () => ({
  useTextSize: () => ({
    setTextSize: vi.fn(),
    increaseTextSize: vi.fn(),
    decreaseTextSize: vi.fn(),
    resetTextSize: vi.fn(),
  }),
}));

type DeferredResponse = {
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
  signal?: AbortSignal;
  url: string;
};

async function flushPromises() {
  for (let i = 0; i < 8; i++) {
    await Promise.resolve();
  }
}

function makeSearchPayload(id: string, title: string, jumpTitle?: string) {
  return {
    identifiedTopics: [
      {
        key: `topic-${id}`,
        label: title,
        icon: '⚡',
        domain: 'Architecture',
        href: '/architecture',
        description: `Topic overview for ${title}`,
        executiveSummary: `Summary for ${title}`,
      },
    ],
    pageCounts: { 'Architecture Hub': 1 },
    navigationalJump: jumpTitle
      ? {
          title: jumpTitle,
          description: `Jump to ${jumpTitle}`,
          href: '/architecture',
          page: 'Architecture Hub',
          badge: 'Jump',
          iconType: 'zap',
        }
      : null,
    items: [
      {
        id,
        title,
        category: 'Architecture',
        page: 'Architecture Hub',
        href: '/architecture',
        badge: 'Scenario',
        snippet: `Result for ${title}`,
        score: 100,
      },
    ],
  };
}

function hasTextInElement(text: string) {
  return (_: string, node: Element | null) => {
    if (!node) return false;
    const nodeHasText = node.textContent === text;
    const childrenDontHaveText = Array.from(node.children).every(
      (child) => child.textContent !== text
    );
    return nodeHasText && childrenDontHaveText;
  };
}

describe('CommandPaletteModal Search Fetch Race Conditions', () => {
  const pending: DeferredResponse[] = [];
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv('NODE_ENV', 'development');
    pending.length = 0;

    globalThis.fetch = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      return new Promise<Response>((resolve, reject) => {
        pending.push({
          url,
          signal: init?.signal ?? undefined,
          resolve: (data) =>
            resolve({
              ok: true,
              json: async () => data,
            } as Response),
          reject,
        });
      });
    }) as typeof fetch;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it('prevents stale Search A from overwriting newer Search B results even if transport ignores abort', async () => {
    render(<CommandPaletteModal onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search concepts/i);

    // Search A starts and fires after 120ms debounce
    fireEvent.change(input, { target: { value: 'spark' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(pending).toHaveLength(1);
    const reqA = pending[0];
    expect(reqA.url).toContain('q=spark');
    expect(reqA.signal?.aborted).toBe(false);

    // Search B starts -> Search A's AbortController must abort
    fireEvent.change(input, { target: { value: 'spark skew' } });
    expect(reqA.signal?.aborted).toBe(true);

    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    expect(pending).toHaveLength(2);
    const reqB = pending[1];
    expect(reqB.url).toContain('q=spark%20skew');

    // Search B resolves FIRST
    await act(async () => {
      reqB.resolve(makeSearchPayload('res-b', 'Skew Salting Result B', 'Jump B'));
      await flushPromises();
    });
    expect(screen.getAllByText(hasTextInElement('Skew Salting Result B')).length).toBeGreaterThanOrEqual(1);

    // Search A resolves LATE (simulating a proxy/mock that ignores AbortSignal)
    await act(async () => {
      reqA.resolve(makeSearchPayload('res-a', 'Stale Result A', 'Jump A'));
      await flushPromises();
    });

    // B's results remain; stale A must NOT appear
    expect(screen.getAllByText(hasTextInElement('Skew Salting Result B')).length).toBeGreaterThanOrEqual(1);
    expect(screen.queryByText(hasTextInElement('Stale Result A'))).toBeNull();
  });

  it('does not allow obsolete Search A failure to clear loading state while Search B is in flight', async () => {
    const { container } = render(<CommandPaletteModal onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search concepts/i);

    fireEvent.change(input, { target: { value: 'delta' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    const reqA = pending[0];

    fireEvent.change(input, { target: { value: 'delta merge' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    const reqB = pending[1];

    // While B is pending, loading indicator must be active
    expect(container.querySelector('.animate-pulse')).not.toBeNull();

    // Obsolete A rejects while B is still pending
    await act(async () => {
      reqA.reject(new Error('Network dropped'));
      await flushPromises();
    });

    // Loading state MUST remain active for B
    expect(container.querySelector('.animate-pulse')).not.toBeNull();

    // Now B finishes -> loading state stops
    await act(async () => {
      reqB.resolve(makeSearchPayload('res-b', 'Delta Merge Result'));
      await flushPromises();
    });
    expect(container.querySelector('.animate-pulse')).toBeNull();
    expect(screen.getAllByText(hasTextInElement('Delta Merge Result')).length).toBeGreaterThanOrEqual(1);
  });

  it('clears companion metadata (navigationalJump) when a subsequent search returns malformed or error response', async () => {
    render(<CommandPaletteModal onClose={vi.fn()} />);
    const input = screen.getByPlaceholderText(/Search concepts/i);

    // Query 1 succeeds with navigational jump card
    fireEvent.change(input, { target: { value: 'spark' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    await act(async () => {
      pending[0].resolve(makeSearchPayload('res-1', 'Spark Core', 'Spark Jump Card'));
      await flushPromises();
    });
    expect(screen.getByText('Spark Jump Card')).toBeDefined();

    // Query 2 returns 200 OK with malformed payload (no items array)
    fireEvent.change(input, { target: { value: 'malformed' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    await act(async () => {
      pending[1].resolve({ unexpected: true });
      await flushPromises();
    });
    expect(screen.queryByText('Spark Jump Card')).toBeNull();
    expect(screen.queryByText('Spark Core')).toBeNull();

    // Query 3 succeeds, then Query 4 fails with network error -> clears companion metadata too
    fireEvent.change(input, { target: { value: 'spark2' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    await act(async () => {
      pending[2].resolve(makeSearchPayload('res-2', 'Spark Core 2', 'Spark Jump Card 2'));
      await flushPromises();
    });
    expect(screen.getByText('Spark Jump Card 2')).toBeDefined();

    fireEvent.change(input, { target: { value: 'broken' } });
    await act(async () => {
      vi.advanceTimersByTime(150);
    });
    await act(async () => {
      pending[3].reject(new Error('500 Server Error'));
      await flushPromises();
    });
    expect(screen.queryByText('Spark Jump Card 2')).toBeNull();
    expect(screen.queryByText('Spark Core 2')).toBeNull();
  });
});
