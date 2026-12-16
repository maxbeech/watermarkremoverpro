'use client'

import { track as trackEvent } from '@/lib/openhelm-analytics'
import { captureClientError } from '@/lib/client-errors'

/**
 * The password-reset calls, written so every path ends in an outcome the form
 * can show.
 *
 * A thrown network error used to leave the submit button on "Sending…" forever
 * with no event and no report: the visitor was stalled and nobody could see it.
 * Same shape as `journey-actions.ts`: the failure event is named by the caller,
 * the exception goes to Sentry under the step's feature name, and the form gets
 * a message to act on. No error text from the server is sent to analytics,
 * because it can echo the email typed.
 */

export interface ResetDeps {
  track: (event: string, params?: Record<string, unknown>) => unknown
  captureError: (err: unknown, feature: string) => void
}

const defaultDeps: ResetDeps = { track: trackEvent, captureError: captureClientError }

export type ResetOutcome = { ok: true } | { ok: false; message: string }

export interface ResetStep {
  /** The funnel event to count when this step fails. */
  failedEvent: string
  /** The Sentry feature tag, a safe token such as `password_reset_request`. */
  feature: string
  /** Shown when the server answers with an error that carries no message. */
  fallback: string
}

/** Run one reset call and return an outcome the form can show. Never throws. */
export async function runResetStep(
  call: () => Promise<{ error?: { message?: string } | null }>,
  step: ResetStep,
  deps: ResetDeps = defaultDeps,
): Promise<ResetOutcome> {
  try {
    const result = await call()
    if (result.error) {
      deps.track(step.failedEvent)
      return { ok: false, message: result.error.message ?? step.fallback }
    }
    return { ok: true }
  } catch (err) {
    deps.captureError(err, step.feature)
    deps.track(step.failedEvent, { reason: 'exception' })
    return { ok: false, message: 'Could not reach the server. Check your connection and try again.' }
  }
}
