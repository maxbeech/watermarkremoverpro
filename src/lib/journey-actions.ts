'use client'

import { track as trackEvent } from '@/lib/openhelm-analytics'
import { EVENTS } from '@/lib/analytics-events'
import { captureClientError } from '@/lib/client-errors'

/**
 * The async steps of the acquisition and upgrade journeys, written so every
 * path ends in an outcome the component can show.
 *
 * A thrown network error used to leave the button busy forever with no event
 * and no report: the user was stalled and nobody could see it. Each function
 * here catches that case, records a funnel failure event with a reason, sends
 * the exception to Sentry under the step's feature name, and returns a message
 * the user can act on. Dependencies are injected so the paths can be tested
 * without a DOM, a network or a live analytics tag.
 */

export interface JourneyDeps {
  track: (event: string, params?: Record<string, unknown>) => unknown
  captureError: (err: unknown, feature: string) => void
}

const defaultDeps: JourneyDeps = { track: trackEvent, captureError: captureClientError }

export type AuthMode = 'signin' | 'signup'

export type AuthOutcome = { ok: true } | { ok: false; message: string }

/** Sign-in or sign-up. `call` is the Better Auth client call for the mode. */
export async function submitAuth(
  mode: AuthMode,
  call: () => Promise<{ error?: { message?: string } | null }>,
  deps: JourneyDeps = defaultDeps,
): Promise<AuthOutcome> {
  const verb = mode === 'signup' ? 'up' : 'in'
  const failed = mode === 'signup' ? EVENTS.signUpFailed : EVENTS.loginFailed
  const succeeded = mode === 'signup' ? EVENTS.signUp : EVENTS.login
  try {
    const result = await call()
    if (result.error) {
      // No error message in the params: Better Auth's text can echo the email
      // typed ("user already exists"), and that must not reach analytics.
      deps.track(failed)
      return { ok: false, message: result.error.message ?? `Sign ${verb} failed.` }
    }
    // GA's recommended sign_up / login. The identity is attached on the next
    // page, once the session cookie exists for the server to read.
    deps.track(succeeded, { method: 'email' })
    return { ok: true }
  } catch (err) {
    deps.captureError(err, mode === 'signup' ? 'auth_signup' : 'auth_signin')
    deps.track(failed, { reason: 'exception' })
    return { ok: false, message: `Sign ${verb} could not be completed. Check your connection and try again.` }
  }
}

export type CheckoutOutcome = { ok: true; url: string } | { ok: false; message: string }

/** Start a Stripe Checkout for Pro. Redirecting is the caller's job. */
export async function requestProCheckout(
  fetchImpl: typeof fetch = fetch,
  deps: JourneyDeps = defaultDeps,
): Promise<CheckoutOutcome> {
  try {
    const res = await fetchImpl('/api/billing/checkout', { method: 'POST' })
    const body = (await res.json().catch(() => null)) as { url?: string; message?: string } | null
    if (!res.ok || !body?.url) {
      deps.track(EVENTS.checkoutFailed, { status: res.status })
      return { ok: false, message: body?.message ?? `Checkout could not be started (${res.status}).` }
    }
    deps.track(EVENTS.checkoutStarted)
    return { ok: true, url: body.url }
  } catch (err) {
    deps.captureError(err, 'checkout_start')
    deps.track(EVENTS.checkoutFailed, { reason: 'exception' })
    return { ok: false, message: 'Checkout could not be started. Check your connection and try again.' }
  }
}
