import { beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * POST /api/v1/check: the analytics it emits and the failure it reports.
 * The engine and ledger are stubbed; the hashed ref is the real function, so
 * the pinned vector proves the client id GA receives is never the raw account id.
 */
const verifyApiKey = vi.fn()
const analyzeOnServer = vi.fn()
const checkAllowance = vi.fn()
const recordUsage = vi.fn()
const trackEvent = vi.fn()
const captureServerError = vi.fn()
const flushSentry = vi.fn()

vi.mock('@/lib/db', () => ({ databaseConfigured: () => true }))
vi.mock('@/lib/api-keys', () => ({ verifyApiKey: (...a: unknown[]) => verifyApiKey(...a) }))
vi.mock('@/lib/server-engine', () => ({ analyzeOnServer: (...a: unknown[]) => analyzeOnServer(...a) }))
vi.mock('@/lib/metering', () => ({
  billableUnits: (words: number) => Math.max(1, Math.ceil(words / 1000)),
  checkAllowance: (...a: unknown[]) => checkAllowance(...a),
  recordUsage: (...a: unknown[]) => recordUsage(...a),
  unitsToPence: (units: number) => units * 2,
}))
vi.mock('@/lib/observability', () => ({
  captureServerError: (...a: unknown[]) => captureServerError(...a),
  flushSentry: (...a: unknown[]) => flushSentry(...a),
}))
vi.mock('@/lib/openhelm-analytics-mp', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/openhelm-analytics-mp')>()),
  configFromEnv: () => ({}),
  trackEvent: (...a: unknown[]) => trackEvent(...a),
}))

const { POST } = await import('./route')

const ACCOUNT = '00000000-0000-0000-0000-000000000000'
const KEY = { id: 'key_1', accountId: ACCOUNT, plan: 'free' }

function request(text = 'Some words to check here.') {
  return new Request('https://example.test/api/v1/check', {
    method: 'POST',
    headers: { authorization: 'Bearer mw_live_test', 'content-type': 'application/json' },
    body: JSON.stringify({ text }),
  })
}

beforeEach(() => {
  for (const m of [verifyApiKey, analyzeOnServer, checkAllowance, recordUsage, trackEvent, captureServerError, flushSentry]) {
    m.mockReset()
  }
  verifyApiKey.mockResolvedValue(KEY)
  checkAllowance.mockResolvedValue({ allowed: true, plan: 'free' })
  analyzeOnServer.mockResolvedValue({ documentHash: 'h', anyDetected: false })
  recordUsage.mockResolvedValue(1)
  trackEvent.mockResolvedValue({ sent: true, events: 1 })
})

describe('POST /api/v1/check analytics', () => {
  it('sends api_check_completed keyed by the hashed ref, with no user properties', async () => {
    const res = await POST(request())
    expect(res.status).toBe(200)
    expect(trackEvent).toHaveBeenCalledTimes(1)
    const [config, name, params] = trackEvent.mock.calls[0]
    expect(name).toBe('api_check_completed')
    expect(config.clientId).toBe('12b9377cbe7e5c94')
    expect(config.userProperties).toBeUndefined()
    expect(params).toEqual({ plan: 'free', billable_units: 1 })
  })

  it('sends api_paywall_hit and never runs the engine when the allowance is spent', async () => {
    checkAllowance.mockResolvedValue({
      allowed: false,
      plan: 'free',
      reason: 'Monthly limit reached.',
      wordCap: 1500,
      checksThisMonth: 3,
      checksPerMonth: 3,
    })
    const res = await POST(request())
    expect(res.status).toBe(402)
    expect(trackEvent.mock.calls[0][1]).toBe('api_paywall_hit')
    expect(analyzeOnServer).not.toHaveBeenCalled()
    expect(recordUsage).not.toHaveBeenCalled()
  })
})

describe('POST /api/v1/check failure capture', () => {
  it('turns an engine exception into a captured, counted 500 instead of a bare failure', async () => {
    const boom = new Error('engine exploded on document text')
    analyzeOnServer.mockRejectedValue(boom)
    const res = await POST(request())

    expect(res.status).toBe(500)
    const body = await res.json()
    expect(body.error).toBe('check_failed')
    // The thrown message can carry document fragments, so it must not reach the caller.
    expect(JSON.stringify(body)).not.toMatch(/engine exploded/)

    expect(captureServerError).toHaveBeenCalledWith(expect.objectContaining({ name: 'Error', message: 'api_check_failed: Error' }), {
      scope: 'api_check',
      accountId: ACCOUNT,
      apiKeyId: 'key_1',
    })
    expect(flushSentry).toHaveBeenCalled()
    const names = trackEvent.mock.calls.map((c) => c[1])
    expect(names).toEqual(['api_check_failed'])
    expect(trackEvent.mock.calls[0][2]).toEqual({ plan: 'free', reason: 'exception' })
    expect(recordUsage).not.toHaveBeenCalled()
  })

  it('treats a failed usage write the same way, so nothing is reported as completed', async () => {
    const boom = new Error('ledger unavailable')
    recordUsage.mockRejectedValue(boom)
    const res = await POST(request())

    expect(res.status).toBe(500)
    expect(captureServerError).toHaveBeenCalledWith(expect.objectContaining({ name: 'Error', message: 'api_check_failed: Error' }), expect.objectContaining({ scope: 'api_check' }))
    expect(trackEvent.mock.calls.map((c) => c[1])).toEqual(['api_check_failed'])
  })

  it('reports a failed allowance lookup as a check failure, not a paywall hit', async () => {
    const boom = new Error('database timeout')
    checkAllowance.mockRejectedValue(boom)
    const res = await POST(request())

    expect(res.status).toBe(500)
    expect(trackEvent.mock.calls.map((c) => c[1])).toEqual(['api_check_failed'])
    expect(captureServerError).toHaveBeenCalledWith(expect.objectContaining({ name: 'Error', message: 'api_check_failed: Error' }), expect.objectContaining({ scope: 'api_check' }))
  })
})
