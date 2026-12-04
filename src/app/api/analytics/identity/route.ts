import { NextResponse } from 'next/server'
import { readEntitlements } from '@/lib/auth'
import { analyticsIdentityFor } from '@/lib/analytics-identity'
import { captureServerError } from '@/lib/observability'

export const runtime = 'nodejs'

const responseHeaders = { 'Cache-Control': 'no-store' }

/**
 * The signed-in visitor's analytics identity: a hashed reference and a plan,
 * never the id or the email. 204 means nobody is signed in.
 */
export async function GET() {
  try {
    const entitlements = await readEntitlements()
    if (!entitlements.signedIn || !entitlements.userId) {
      return new NextResponse(null, { status: 204, headers: responseHeaders })
    }
    const identity = await analyticsIdentityFor(entitlements.userId, entitlements.plan)
    return NextResponse.json(identity, { headers: responseHeaders })
  } catch (error) {
    captureServerError(error, { scope: 'analytics_identity' })
    return NextResponse.json({ error: 'identity_unavailable' }, { status: 503, headers: responseHeaders })
  }
}
