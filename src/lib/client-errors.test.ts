import { beforeEach, describe, expect, it, vi } from 'vitest'

const captureException = vi.fn()
const captureMessage = vi.fn()
vi.mock('@sentry/nextjs', () => ({
  captureException: (...a: unknown[]) => captureException(...a),
  captureMessage: (...a: unknown[]) => captureMessage(...a),
}))

const { captureClientError, captureClientMessage } = await import('./client-errors')

beforeEach(() => {
  captureException.mockReset()
  captureMessage.mockReset()
})

describe('captureClientError', () => {
  it('reports the exception under the journey step as its feature tag', () => {
    const err = new TypeError('Failed to fetch')
    captureClientError(err, 'checkout_start')
    // The message is replaced by a stable step code; the original text never reaches Sentry.
    expect(captureException).toHaveBeenCalledWith(expect.objectContaining({ name: 'TypeError', message: 'checkout_start_failed: TypeError' }), { tags: { feature: 'checkout_start' } })
  })

  it('wraps a non-Error thrown value so Sentry still receives an exception', () => {
    captureClientError('network down', 'auth_signin')
    const [sent] = captureException.mock.calls[0]
    expect(sent).toBeInstanceOf(Error)
    expect((sent as Error).message).toBe('auth_signin_failed: Error')
    expect((sent as Error).message).not.toContain('network down')
  })

  it('never throws when Sentry itself fails, so reporting cannot become a second failure', () => {
    captureException.mockImplementation(() => {
      throw new Error('transport down')
    })
    expect(() => captureClientError(new Error('x'), 'check')).not.toThrow()
  })
})

describe('captureClientMessage', () => {
  it('reports a handled failure as a warning under its feature', () => {
    captureClientMessage('Pro plan not confirmed after checkout return', 'checkout_return')
    expect(captureMessage).toHaveBeenCalledWith('Pro plan not confirmed after checkout return', {
      level: 'warning',
      tags: { feature: 'checkout_return' },
    })
  })
})
