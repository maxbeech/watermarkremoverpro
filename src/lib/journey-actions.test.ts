import { describe, expect, it, vi } from 'vitest'
import { requestProCheckout, submitAuth, type JourneyDeps } from './journey-actions'

// The defaults reach the real analytics tag and Sentry; the tests pass their own.
vi.mock('@/lib/openhelm-analytics', () => ({ track: vi.fn() }))
vi.mock('@/lib/client-errors', () => ({ captureClientError: vi.fn() }))

/**
 * The async journey steps. Each case pins two things: which funnel event the
 * path emits (the names OpenHelm reads), and that a thrown request is reported
 * and leaves the caller with a message, so the user is never stalled silently.
 */
function deps() {
  const track = vi.fn()
  const captureError = vi.fn()
  return { track, captureError, value: { track, captureError } satisfies JourneyDeps }
}

describe('submitAuth', () => {
  it('emits sign_up and returns ok on success', async () => {
    const d = deps()
    const out = await submitAuth('signup', async () => ({ error: null }), d.value)
    expect(out).toEqual({ ok: true })
    expect(d.track).toHaveBeenCalledWith('sign_up', { method: 'email' })
    expect(d.captureError).not.toHaveBeenCalled()
  })

  it('emits login on a successful sign-in', async () => {
    const d = deps()
    await submitAuth('signin', async () => ({ error: null }), d.value)
    expect(d.track).toHaveBeenCalledWith('login', { method: 'email' })
  })

  it('shows the server message and emits sign_up_failed with no message in the params', async () => {
    const d = deps()
    const out = await submitAuth(
      'signup',
      async () => ({ error: { message: 'User already exists' } }),
      d.value,
    )
    expect(out).toEqual({ ok: false, message: 'User already exists' })
    expect(d.track).toHaveBeenCalledWith('sign_up_failed')
    expect(JSON.stringify(d.track.mock.calls)).not.toMatch(/already exists/)
  })

  it('catches a thrown request, reports it, and returns a message instead of stalling', async () => {
    const d = deps()
    const boom = new TypeError('Failed to fetch')
    const out = await submitAuth('signin', async () => Promise.reject(boom), d.value)
    expect(out.ok).toBe(false)
    expect(out).toMatchObject({ message: expect.stringContaining('Check your connection') })
    expect(d.track).toHaveBeenCalledWith('login_failed', { reason: 'exception' })
    expect(d.captureError).toHaveBeenCalledWith(boom, 'auth_signin')
  })

  it('names the sign-up feature when a sign-up request throws', async () => {
    const d = deps()
    await submitAuth('signup', async () => Promise.reject(new Error('offline')), d.value)
    expect(d.captureError).toHaveBeenCalledWith(expect.any(Error), 'auth_signup')
    expect(d.track).toHaveBeenCalledWith('sign_up_failed', { reason: 'exception' })
  })
})

describe('requestProCheckout', () => {
  it('emits checkout_started and returns the Stripe URL', async () => {
    const d = deps()
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ url: 'https://stripe.test/c' }), { status: 200 }))
    const out = await requestProCheckout(fetchImpl as unknown as typeof fetch, d.value)
    expect(out).toEqual({ ok: true, url: 'https://stripe.test/c' })
    expect(fetchImpl).toHaveBeenCalledWith('/api/billing/checkout', { method: 'POST' })
    expect(d.track).toHaveBeenCalledWith('checkout_started')
  })

  it('emits checkout_failed with the status and the server message on a refusal', async () => {
    const d = deps()
    const fetchImpl = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: 'Sign in first.' }), { status: 401 }))
    const out = await requestProCheckout(fetchImpl as unknown as typeof fetch, d.value)
    expect(out).toEqual({ ok: false, message: 'Sign in first.' })
    expect(d.track).toHaveBeenCalledWith('checkout_failed', { status: 401 })
    expect(d.captureError).not.toHaveBeenCalled()
  })

  it('reports a thrown request and returns a message, so the button is not left busy', async () => {
    const d = deps()
    const boom = new TypeError('Failed to fetch')
    const fetchImpl = vi.fn().mockRejectedValue(boom)
    const out = await requestProCheckout(fetchImpl as unknown as typeof fetch, d.value)
    expect(out.ok).toBe(false)
    expect(d.track).toHaveBeenCalledWith('checkout_failed', { reason: 'exception' })
    expect(d.captureError).toHaveBeenCalledWith(boom, 'checkout_start')
  })
})
