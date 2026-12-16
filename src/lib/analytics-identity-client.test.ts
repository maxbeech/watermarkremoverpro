import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * The browser half of "who is this visitor". Pins the consent rule (nothing is
 * attached without consent), the three-way lookup (signed in, signed out and
 * unreachable must never be confused), and that no test-user marker is ever
 * sent: the product's auth cannot carry one, so `isTest` is never passed.
 */
const identify = vi.fn()
const captureClientError = vi.fn()
const captureClientMessage = vi.fn()
vi.mock('@/lib/openhelm-analytics', () => ({ identify: (...a: unknown[]) => identify(...a) }))
vi.mock('@/lib/client-errors', () => ({
  captureClientError: (...a: unknown[]) => captureClientError(...a),
  captureClientMessage: (...a: unknown[]) => captureClientMessage(...a),
}))

const storage = new Map<string, string>()
const fetchMock = vi.fn()

const CONSENT = 'wrp_analytics_consent'

beforeEach(async () => {
  vi.resetModules()
  identify.mockReset()
  captureClientError.mockReset()
  captureClientMessage.mockReset()
  fetchMock.mockReset()
  storage.clear()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => storage.get(k) ?? null,
      setItem: (k: string, v: string) => void storage.set(k, v),
      removeItem: (k: string) => void storage.delete(k),
    },
  })
  vi.stubGlobal('fetch', fetchMock)
})
afterEach(() => {
  vi.unstubAllGlobals()
})

async function client() {
  return import('./analytics-identity-client')
}

describe('consent gate', () => {
  it('attaches nothing and makes no request for a visitor who has not consented', async () => {
    const { refreshIdentity } = await client()
    expect(await refreshIdentity()).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(identify).not.toHaveBeenCalled()
  })

  it('attaches identity once the visitor has consented', async () => {
    storage.set(CONSENT, 'granted')
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ userRef: '12b9377cbe7e5c94', plan: 'paid' }), { status: 200 }))
    const { refreshIdentity } = await client()
    await refreshIdentity()
    expect(identify).toHaveBeenCalledWith({ userRef: '12b9377cbe7e5c94', plan: 'paid' })
  })

  it('treats any consent value other than granted as not consented', async () => {
    storage.set(CONSENT, 'denied')
    const { applyIdentity } = await client()
    applyIdentity({ kind: 'signed-in', identity: { userRef: '12b9377cbe7e5c94', plan: 'free' } })
    expect(identify).not.toHaveBeenCalled()
  })
})

describe('lookup', () => {
  it('reads a signed-in visitor as their hashed ref and plan, never the id or email', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ userRef: '12b9377cbe7e5c94', plan: 'free' }), { status: 200 }))
    const { lookupIdentity } = await client()
    const lookup = await lookupIdentity()
    expect(lookup).toEqual({ kind: 'signed-in', identity: { userRef: '12b9377cbe7e5c94', plan: 'free' } })
    expect(JSON.stringify(lookup)).not.toMatch(/@|0000-0000/)
  })

  it('reads 204 as signed out, not as unreachable', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))
    const { lookupIdentity } = await client()
    expect(await lookupIdentity()).toEqual({ kind: 'signed-out' })
    expect(captureClientError).not.toHaveBeenCalled()
  })

  it('reports a thrown request to Sentry and answers unreachable', async () => {
    const boom = new TypeError('Failed to fetch')
    fetchMock.mockRejectedValue(boom)
    const { lookupIdentity } = await client()
    expect(await lookupIdentity()).toEqual({ kind: 'unreachable' })
    expect(captureClientError).toHaveBeenCalledWith(boom, 'analytics_identity')
  })

  it('reports a server error as a warning and answers unreachable', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }))
    const { lookupIdentity } = await client()
    expect(await lookupIdentity()).toEqual({ kind: 'unreachable' })
    expect(captureClientMessage).toHaveBeenCalledWith('Analytics identity lookup returned 500', 'analytics_identity')
  })
})

describe('applying a lookup', () => {
  it('labels a signed-out visitor anonymous, with no ref, since there is no account to hash', async () => {
    storage.set(CONSENT, 'granted')
    const { applyIdentity } = await client()
    applyIdentity({ kind: 'signed-out' })
    expect(identify).toHaveBeenCalledWith({ plan: 'anonymous' })
  })

  it('does not overwrite the previous properties when the server could not be reached', async () => {
    storage.set(CONSENT, 'granted')
    const { applyIdentity } = await client()
    applyIdentity({ kind: 'unreachable' })
    expect(identify).not.toHaveBeenCalled()
  })

  it('never passes a test-user marker, because this product’s auth cannot carry one', async () => {
    storage.set(CONSENT, 'granted')
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ userRef: '12b9377cbe7e5c94', plan: 'paid' }), { status: 200 }))
    const { refreshIdentity } = await client()
    await refreshIdentity()
    expect(identify.mock.calls[0][0]).not.toHaveProperty('isTest')
  })
})
