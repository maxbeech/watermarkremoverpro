'use client'

import * as Sentry from '@sentry/nextjs'
import { redactedError } from '@/lib/error-redaction'

/**
 * How a browser component reports a failure it has already handled.
 *
 * A handled failure still needs a trail: the funnel event says a step failed,
 * and this says why in Sentry. `feature` is the journey step or surface, a safe
 * token such as `checkout_start` or `auth_signup`, so one grouped issue per
 * step can be watched clear. No message text, email or document content goes
 * in, because the error object is passed through unchanged and the product's
 * promise is that a document never leaves the browser.
 *
 * Reporting must never become a second failure, so both helpers swallow their
 * own errors. Sentry's client init is in src/instrumentation-client.ts.
 */
export function captureClientError(err: unknown, feature: string): void {
  try {
    Sentry.captureException(redactedError(err, feature), { tags: { feature } })
  } catch {
    // Reporting an error must not become an error.
  }
}

/** A handled failure that is not an exception, reported as a warning. */
export function captureClientMessage(message: string, feature: string): void {
  try {
    Sentry.captureMessage(message, { level: 'warning', tags: { feature } })
  } catch {
    // see above
  }
}
