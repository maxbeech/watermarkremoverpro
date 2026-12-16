'use client'

import { identify } from '@/lib/openhelm-analytics'
import type { AnalyticsIdentity } from '@/lib/analytics-identity'
import { analyticsConsented } from '@/lib/analytics-consent'
import { captureClientError, captureClientMessage } from '@/lib/client-errors'

/**
 * Pages here are static, so the browser asks who it is rather than the page
 * being rendered per visitor. A local flag, set at sign-in and cleared at
 * sign-out, is kept so a signed-out browser can be told apart on sign-out.
 */
const FLAG = 'wrp_signed_in'

function store(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export const markSignedIn = () => store()?.setItem(FLAG, '1')
export const markSignedOut = () => store()?.removeItem(FLAG)

/**
 * What the server said about the visitor. Three answers, because "nobody is
 * signed in" and "we could not find out" must not be collapsed: treating an
 * unreachable server as a signed-out visitor would label a paying customer as
 * anonymous for as long as the outage lasts.
 */
export type IdentityLookup =
  | { kind: 'signed-in'; identity: AnalyticsIdentity }
  | { kind: 'signed-out' }
  | { kind: 'unreachable' }

/**
 * Ask the server who is signed in. Sends nothing to analytics, so it is safe
 * to call for any visitor (the purchase check needs it whether or not they
 * consented to identification).
 */
export async function lookupIdentity(): Promise<IdentityLookup> {
  try {
    const res = await fetch('/api/analytics/identity', { cache: 'no-store' })
    if (res.status === 204) {
      markSignedOut()
      return { kind: 'signed-out' }
    }
    if (!res.ok) {
      captureClientMessage(`Analytics identity lookup returned ${res.status}`, 'analytics_identity')
      return { kind: 'unreachable' }
    }
    const identity = (await res.json()) as AnalyticsIdentity
    return { kind: 'signed-in', identity }
  } catch (err) {
    captureClientError(err, 'analytics_identity')
    return { kind: 'unreachable' }
  }
}

/**
 * Attach a lookup result to later analytics events, only with consent.
 *
 * Signed-in visitors get their hashed ref and plan. Signed-out visitors get
 * `plan: anonymous` with no ref, since they have no account id to hash. An
 * unreachable lookup sets nothing: the previous properties stay in place rather
 * than being overwritten with a guess.
 */
export function applyIdentity(lookup: IdentityLookup): void {
  if (!analyticsConsented()) return
  if (lookup.kind === 'signed-in') identify(lookup.identity)
  else if (lookup.kind === 'signed-out') identify({ plan: 'anonymous' })
}

/** Look up the visitor and attach the result, if they have consented. */
export async function refreshIdentity(): Promise<IdentityLookup | null> {
  if (!analyticsConsented()) return null
  const lookup = await lookupIdentity()
  applyIdentity(lookup)
  return lookup
}
