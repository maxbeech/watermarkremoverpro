import { NextResponse } from 'next/server'
import { captureServerError, flushSentry } from '@/lib/observability'
import { redactedError } from '@/lib/error-redaction'
import { z } from 'zod'
import { verifyApiKey } from '@/lib/api-keys'
import { databaseConfigured } from '@/lib/db'
import { analyzeOnServer } from '@/lib/server-engine'
import { billableUnits, checkAllowance, recordUsage, unitsToPence } from '@/lib/metering'
import { countWords } from '@/lib/detector/tokenize'
import { SUPPORTED_LANGUAGES } from '@/lib/detector/languages'
import { configFromEnv, trackEvent, userRefFor } from '@/lib/openhelm-analytics-mp'
import { SITE } from '@/lib/site'

export const runtime = 'nodejs'

/**
 * POST /api/v1/check, the metered capability.
 *
 * This is the surface an agent buys. It is the same engine the browser runs, so
 * the numbers an agent gets are the numbers a person would get on the same text,
 * plus the keys only a server can hold.
 *
 * Note what this endpoint does NOT offer, on any plan: any form of rewriting.
 * There is no parameter for it and no sibling REST route that does it, by
 * design: rewriting is on-device only, on every tier, and a REST endpoint
 * that accepted document text would break that guarantee. It is exposed
 * instead via the MCP server's reduce_ai_evidence tool and the published
 * local package/CLI, both of which run in the caller's own process. See
 * docs/REWRITE_PHILOSOPHY.md.
 *
 * Analytics: `api_paywall_hit`, `api_check_completed` and `api_check_failed` go
 * to GA through the Measurement Protocol, keyed by the hashed account ref. No
 * user properties are attached because an API call carries no browser consent.
 */

const BodySchema = z.object({
  text: z.string().min(1, 'text is required'),
  language: z.enum(SUPPORTED_LANGUAGES).optional(),
  granularity: z.enum(['sentence', 'paragraph']).optional(),
  fdr: z.number().gt(0).lt(1).optional(),
})

export async function POST(request: Request) {
  if (!databaseConfigured()) {
    // Metered access cannot be granted without the ledger that meters it.
    return NextResponse.json(
      {
        error: 'metering_unavailable',
        message:
          'This deployment has no database configured, so API keys cannot be verified and usage cannot be metered. The on-device check at /check is unaffected.',
      },
      { status: 503 },
    )
  }

  let key
  try {
    key = await verifyApiKey(request.headers.get('authorization'))
  } catch (err) {
    captureServerError(err, { scope: 'api_key_verification' })
    // Not wrapped by withSentryConfig, so flush explicitly before this
    // serverless invocation freezes at response time.
    await flushSentry()
    return NextResponse.json(
      { error: 'verification_failed', message: (err as Error).message },
      { status: 503 },
    )
  }

  if (!key) {
    return NextResponse.json(
      {
        error: 'unauthorized',
        message: `Provide a ${SITE.name} API key as "Authorization: Bearer mw_live_...".`,
        documentation: '/docs/api',
      },
      { status: 401 },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid_json', message: 'The request body is not valid JSON.' }, { status: 400 })
  }

  const parsed = BodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'invalid_request',
        message: 'The request body did not validate.',
        issues: parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
      { status: 400 },
    )
  }

  const words = countWords(parsed.data.text)
  const apiAnalytics = async () => ({ ...configFromEnv(), clientId: await userRefFor(key.accountId), surface: 'server' as const })

  let units: number
  let result: Awaited<ReturnType<typeof analyzeOnServer>>
  try {
    const allowance = await checkAllowance(key.accountId, key.plan, words)
    if (!allowance.allowed) {
      // The API-caller equivalent of a browser visitor hitting a paywall. It is
      // only way to see this journey at all, since an API integration has no
      // browser to fire a client-side event from.
      // Awaited, not fire-and-forget: a serverless runtime can freeze
      // as soon as the response is sent, so an un-awaited fetch here has no
      // guarantee of completing. sendEvents/trackEvent never throw, so this
      // adds no new failure mode to the response.
      await trackEvent(await apiAnalytics(), 'api_paywall_hit', { plan: allowance.plan })
      return NextResponse.json(
        {
          error: 'allowance_exceeded',
          message: allowance.reason,
          plan: allowance.plan,
          wordCap: allowance.wordCap,
          checksThisMonth: allowance.checksThisMonth,
          checksPerMonth: allowance.checksPerMonth,
        },
        { status: 402 },
      )
    }

    result = await analyzeOnServer(parsed.data.text, {
      language: parsed.data.language,
      granularity: parsed.data.granularity,
      fdr: parsed.data.fdr,
    })

    // Metered on words submitted, whether or not a statistic could be computed,
    // a document too short to score still costs a call. That is stated in the
    // pricing document rather than being a surprise on an invoice.
    units = await recordUsage({
      accountId: key.accountId,
      apiKeyId: key.id,
      surface: 'api',
      words,
      documentHash: result.documentHash,
    })
  } catch (err) {
    // A handled failure, not a bare 500. Without this an engine or ledger
    // exception left the caller with no reply body, and the operator with no
    // issue to watch. The event lets the API funnel count it as a failed check.
    captureServerError(redactedError(err, 'api_check'), { scope: 'api_check', accountId: key.accountId, apiKeyId: key.id })
    await flushSentry()
    await trackEvent(await apiAnalytics(), 'api_check_failed', { plan: key.plan, reason: 'exception' })
    return NextResponse.json(
      {
        error: 'check_failed',
        message: 'The check could not be completed. Try the request again.',
        documentation: '/docs/api',
      },
      { status: 500 },
    )
  }

  // Awaited for the same reason as the paywall event above.
  await trackEvent(await apiAnalytics(), 'api_check_completed', { plan: key.plan, billable_units: units })

  return NextResponse.json(
    {
      result,
      billing: {
        words,
        billableUnits: units,
        unitWords: 1000,
        pence: unitsToPence(units),
        currency: 'GBP',
      },
    },
    {
      status: 200,
      headers: {
        'X-Billable-Units': String(units),
        'Cache-Control': 'no-store',
      },
    },
  )
}

export async function GET() {
  return NextResponse.json(
    {
      error: 'method_not_allowed',
      message: 'POST a JSON body of { text, language?, granularity?, fdr? } to this endpoint.',
      documentation: '/docs/api',
      pricing: '/pricing.json',
      unitPreview: { unitWords: 1000, pencePerUnit: unitsToPence(billableUnits(1000)), currency: 'GBP' },
    },
    { status: 405 },
  )
}
