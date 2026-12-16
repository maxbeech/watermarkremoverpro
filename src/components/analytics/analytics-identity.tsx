'use client'

import { useEffect } from 'react'
import { markSignedIn, refreshIdentity } from '@/lib/analytics-identity-client'
import { analyticsConsented } from '@/lib/analytics-consent'

/**
 * Renders nothing. Sets the user properties once per page load, and only for a
 * visitor who has consented to identification. A page that has already verified
 * the session passes `assumeSignedIn`, which also covers people who signed in
 * before the local flag existed.
 *
 * Consent is checked before any request is made, so a visitor who has not
 * consented never reaches the identity endpoint from here.
 */
export function AnalyticsIdentity({ assumeSignedIn = false }: { assumeSignedIn?: boolean }) {
  useEffect(() => {
    if (!analyticsConsented()) return
    if (assumeSignedIn) markSignedIn()
    void refreshIdentity()
  }, [assumeSignedIn])
  return null
}
