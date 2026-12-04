import { beforeEach, describe, expect, it, vi } from 'vitest'

const readEntitlements = vi.fn()
const captureServerError = vi.fn()
vi.mock('@/lib/auth', () => ({ readEntitlements: () => readEntitlements() }))

vi.mock('@/lib/observability', () => ({ captureServerError: (...args: unknown[]) => captureServerError(...args) }))

const { GET } = await import('./route')

beforeEach(() => {
  readEntitlements.mockReset()
  captureServerError.mockReset()
})

describe('GET /api/analytics/identity', () => {
  it('answers 204 when nobody is signed in', async () => {
    readEntitlements.mockResolvedValue({ signedIn: false, userId: null, plan: 'free' })
    const res = await GET()
    expect(res.status).toBe(204)
  })

  it('returns an uncached temporary error when the session cannot be read', async () => {
    const failure = new Error('Failed to get session')
    readEntitlements.mockRejectedValue(failure)

    const res = await GET()

    expect(res.status).toBe(503)
    expect(res.headers.get('cache-control')).toBe('no-store')
    expect(await res.json()).toEqual({ error: 'identity_unavailable' })
    expect(captureServerError).toHaveBeenCalledWith(failure, { scope: 'analytics_identity' })
  })

  it('returns a hashed ref and the plan, never the id or email', async () => {
    readEntitlements.mockResolvedValue({
      signedIn: true,
      userId: '00000000-0000-0000-0000-000000000000',
      email: 'someone@example.com',
      plan: 'pro',
    })
    const res = await GET()
    const body = await res.json()
    expect(body).toEqual({ userRef: '12b9377cbe7e5c94', plan: 'paid' })
    expect(JSON.stringify(body)).not.toMatch(/@|0000-0000/)
    expect(res.headers.get('cache-control')).toBe('no-store')
  })
})
