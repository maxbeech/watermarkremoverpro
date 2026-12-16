import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The tracker is a React effect; the part worth pinning is what it sends when
 * the plan does or does not become Pro, so this drives the same calls it makes.
 */
const track = vi.fn()
const lookupIdentity = vi.fn()
const applyIdentity = vi.fn()
const captureClientMessage = vi.fn()
vi.mock('@/lib/openhelm-analytics', () => ({ track: (...a: unknown[]) => track(...a) }))
vi.mock('@/lib/analytics-identity-client', () => ({
  lookupIdentity: () => lookupIdentity(),
  applyIdentity: (lookup: unknown) => applyIdentity(lookup),
}))
vi.mock('@/lib/client-errors', () => ({
  captureClientMessage: (...a: unknown[]) => captureClientMessage(...a),
}))
vi.mock('react', () => ({ useEffect: (fn: () => void | (() => void)) => (effect = fn) }))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))

let effect: (() => void | (() => void)) | undefined

const store = new Map<string, string>()
const signedIn = (plan: 'free' | 'paid') => ({
  kind: 'signed-in',
  identity: { userRef: '12b9377cbe7e5c94', plan },
})

beforeEach(() => {
  vi.useFakeTimers()
  track.mockReset()
  lookupIdentity.mockReset()
  applyIdentity.mockReset()
  captureClientMessage.mockReset()
  store.clear()
  vi.stubGlobal('window', {
    sessionStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    },
  })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

async function mount() {
  const { CheckoutReturnTracker } = await import('./checkout-return-tracker')
  CheckoutReturnTracker()
  return effect!()
}

describe('CheckoutReturnTracker', () => {
  it('sends purchase once the plan is paid, with the plan price', async () => {
    lookupIdentity.mockResolvedValue(signedIn('paid'))
    await mount()
    await vi.advanceTimersByTimeAsync(0)
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith(
      'purchase',
      expect.objectContaining({ currency: 'GBP', value: 19 }),
    )
  })

  it('re-sets the analytics plan on every lookup, so the paid plan lands right after payment', async () => {
    lookupIdentity.mockResolvedValue(signedIn('paid'))
    await mount()
    await vi.advanceTimersByTimeAsync(0)
    expect(applyIdentity).toHaveBeenCalledWith(signedIn('paid'))
  })

  it('waits for a late webhook, then sends purchase', async () => {
    lookupIdentity
      .mockResolvedValueOnce(signedIn('free'))
      .mockResolvedValue(signedIn('paid'))
    await mount()
    await vi.advanceTimersByTimeAsync(0)
    expect(track).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(2000)
    expect(track).toHaveBeenCalledWith('purchase', expect.any(Object))
  })

  it('reports purchase_unconfirmed and a Sentry warning when the plan never becomes paid', async () => {
    lookupIdentity.mockResolvedValue(signedIn('free'))
    await mount()
    await vi.advanceTimersByTimeAsync(30_000)
    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('purchase_unconfirmed')
    expect(captureClientMessage).toHaveBeenCalledTimes(1)
    expect(captureClientMessage).toHaveBeenCalledWith(
      'Pro plan not confirmed after checkout return',
      'checkout_return',
    )
  })

  it('does not report unconfirmed while the server is merely unreachable and then recovers', async () => {
    lookupIdentity
      .mockResolvedValueOnce({ kind: 'unreachable' })
      .mockResolvedValue(signedIn('paid'))
    await mount()
    await vi.advanceTimersByTimeAsync(2000)
    expect(captureClientMessage).not.toHaveBeenCalled()
    expect(track).toHaveBeenCalledWith('purchase', expect.any(Object))
  })

  it('does not send a second purchase for the same browser session', async () => {
    store.set('wrp_purchase_sent', '1')
    lookupIdentity.mockResolvedValue(signedIn('paid'))
    await mount()
    await vi.advanceTimersByTimeAsync(0)
    expect(track).not.toHaveBeenCalled()
  })
})
