import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/**
 * What the browser boundary sends as user properties. OpenHelm reads
 * `oh_user_ref`, `oh_plan` and `oh_is_test` from these, so the exact keys and
 * values are the contract. The test marker is only ever the string "true" and
 * is absent for everyone else (never "false").
 */
const original = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID

type Win = { dataLayer: unknown[]; location: { href: string } }

async function loadWithWindow(): Promise<{ win: Win; identify: typeof import('./openhelm-analytics').identify }> {
  vi.resetModules()
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = 'G-TEST12345'
  const win: Win = { dataLayer: [], location: { href: 'https://x.test/' } }
  vi.stubGlobal('window', win)
  const mod = await import('./openhelm-analytics')
  return { win, identify: mod.identify }
}

/** The properties of the single `set user_properties` command, as gtag reads them. */
function userProperties(win: Win): Record<string, unknown> {
  const command = Array.from(win.dataLayer[0] as ArrayLike<unknown>)
  expect(command[0]).toBe('set')
  expect(command[1]).toBe('user_properties')
  return command[2] as Record<string, unknown>
}

beforeEach(() => {
  vi.resetModules()
})
afterEach(() => {
  vi.unstubAllGlobals()
  if (original === undefined) delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
  else process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = original
})

describe('identify', () => {
  it('sends the hashed ref and the plan for a signed-in account', async () => {
    const { win, identify } = await loadWithWindow()
    expect(identify({ userRef: '12b9377cbe7e5c94', plan: 'paid' })).toBe(true)
    expect(userProperties(win)).toEqual({ oh_user_ref: '12b9377cbe7e5c94', oh_plan: 'paid' })
  })

  it('sends only oh_plan=anonymous for a visitor with no account, since there is no id to hash', async () => {
    const { win, identify } = await loadWithWindow()
    expect(identify({ plan: 'anonymous' })).toBe(true)
    expect(userProperties(win)).toEqual({ oh_plan: 'anonymous' })
  })

  it('refuses to send a signed-in plan without a ref rather than sending a half-identity', async () => {
    const { win, identify } = await loadWithWindow()
    expect(identify({ plan: 'free' } as unknown as Parameters<typeof identify>[0])).toBe(false)
    expect(win.dataLayer).toHaveLength(0)
  })

  it('sets oh_is_test to "true" only when the account is one of the product’s test accounts', async () => {
    const { win, identify } = await loadWithWindow()
    identify({ userRef: '12b9377cbe7e5c94', plan: 'free', isTest: true })
    expect(userProperties(win)).toEqual({ oh_user_ref: '12b9377cbe7e5c94', oh_plan: 'free', oh_is_test: 'true' })
  })

  it('leaves oh_is_test out entirely for everyone else, never sending "false"', async () => {
    const { win, identify } = await loadWithWindow()
    identify({ userRef: '12b9377cbe7e5c94', plan: 'free', isTest: false })
    identify({ userRef: '12b9377cbe7e5c94', plan: 'free' })
    for (const entry of win.dataLayer) {
      const props = Array.from(entry as ArrayLike<unknown>)[2] as Record<string, unknown>
      expect(props).not.toHaveProperty('oh_is_test')
    }
  })

  it('sends nothing when measurement is not configured', async () => {
    vi.resetModules()
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID
    const win: Win = { dataLayer: [], location: { href: 'https://x.test/' } }
    vi.stubGlobal('window', win)
    const { identify } = await import('./openhelm-analytics')
    expect(identify({ plan: 'anonymous' })).toBe(false)
    expect(win.dataLayer).toHaveLength(0)
  })
})
