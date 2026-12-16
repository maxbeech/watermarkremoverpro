'use client'

/**
 * Whether this visitor has consented to analytics that identifies them.
 *
 * The user properties `oh_user_ref` (a hash of the account id) and `oh_plan`
 * are only sent when this returns true. Plain page views and journey events
 * keep their existing behaviour, which this change does not alter.
 *
 * No consent interface ships in this product yet, so nothing writes the key
 * and this is false for every visitor. That is deliberate: the product has no
 * record of consent to measure against, and guessing "yes" would send a
 * pseudonymous identifier for people who never agreed. A future consent banner
 * sets `CONSENT_KEY` to `granted` (and clears it on withdrawal). Until then the
 * identity properties are inert, and the user funnel shows them as a gap.
 */
export const CONSENT_KEY = 'wrp_analytics_consent'
export const CONSENT_GRANTED = 'granted'

export function analyticsConsented(): boolean {
  try {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem(CONSENT_KEY) === CONSENT_GRANTED
  } catch {
    // Storage blocked (private mode, strict settings): treat as not consented.
    return false
  }
}
