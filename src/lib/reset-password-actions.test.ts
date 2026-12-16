import { describe, expect, it, vi } from 'vitest'
import { runResetStep } from './reset-password-actions'

const STEP = {
  failedEvent: 'password_reset_failed',
  feature: 'password_reset_request',
  fallback: 'Could not send the reset email.',
}

function deps() {
  return { track: vi.fn(), captureError: vi.fn() }
}

describe('runResetStep', () => {
  it('returns ok and records nothing when the server accepts the call', async () => {
    const d = deps()
    const outcome = await runResetStep(async () => ({ error: null }), STEP, d)
    expect(outcome).toEqual({ ok: true })
    expect(d.track).not.toHaveBeenCalled()
    expect(d.captureError).not.toHaveBeenCalled()
  })

  it('counts the failure event and shows the server message, never sending that text to analytics', async () => {
    const d = deps()
    const outcome = await runResetStep(
      async () => ({ error: { message: 'No account for someone@example.com' } }),
      STEP,
      d,
    )
    expect(outcome).toEqual({ ok: false, message: 'No account for someone@example.com' })
    expect(d.track).toHaveBeenCalledWith('password_reset_failed')
    expect(JSON.stringify(d.track.mock.calls)).not.toMatch(/@/)
    expect(d.captureError).not.toHaveBeenCalled()
  })

  it('uses the step fallback when the server error carries no message', async () => {
    const d = deps()
    const outcome = await runResetStep(async () => ({ error: {} }), STEP, d)
    expect(outcome).toEqual({ ok: false, message: 'Could not send the reset email.' })
  })

  it('reports a thrown request to Sentry, counts the failure, and frees the form with a message', async () => {
    const d = deps()
    const boom = new TypeError('Failed to fetch')
    const outcome = await runResetStep(() => Promise.reject(boom), STEP, d)
    expect(d.captureError).toHaveBeenCalledWith(boom, 'password_reset_request')
    expect(d.track).toHaveBeenCalledWith('password_reset_failed', { reason: 'exception' })
    expect(outcome.ok).toBe(false)
    if (!outcome.ok) expect(outcome.message).toMatch(/Check your connection/)
  })

  it('never throws, so the form cannot be left busy', async () => {
    const d = deps()
    await expect(
      runResetStep(
        () => {
          throw new Error('synchronous failure')
        },
        { ...STEP, feature: 'password_reset_complete', failedEvent: 'password_reset_completion_failed' },
        d,
      ),
    ).resolves.toMatchObject({ ok: false })
    expect(d.captureError).toHaveBeenCalledWith(expect.any(Error), 'password_reset_complete')
  })
})
