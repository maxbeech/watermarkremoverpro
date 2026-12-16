import { afterEach, describe, expect, it, vi } from 'vitest'
import { observeActiveReturns, type ActiveReturnBrowserPorts } from './analytics-return-browser'
import { ACTIVE_RETURN_POLICY } from './analytics-return'
import { CONSENT_GRANTED, CONSENT_KEY, analyticsConsented } from './analytics-consent'

/**
 * The active-return tracker is mounted with the same consent key as identify().
 * Without that key it treats every visitor as consented, so these tests pin the
 * contract the mount depends on: no consent, no measurement; consent, one return.
 */

const HOUR = 60 * 60 * 1000

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => (data.has(k) ? (data.get(k) as string) : null),
    setItem: (k: string, v: string) => void data.set(k, String(v)),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
    key: () => null,
    get length() { return data.size },
  } as unknown as Storage
}

function harness(consentValue: string | null) {
  const storage = memoryStorage()
  if (consentValue !== null) storage.setItem(CONSENT_KEY, consentValue)
  const sent: Array<{ name: string; params: Record<string, string | number> }> = []
  let now = 0
  const listeners = new Map<string, Array<(e: { isTrusted: boolean }) => void>>()
  const ports: ActiveReturnBrowserPorts = {
    storage,
    document: {
      visibilityState: 'visible',
      addEventListener: (type, listener) => {
        listeners.set(type, [...(listeners.get(type) ?? []), listener])
      },
      removeEventListener: () => {},
    },
    now: () => now,
    consented: () => storage.getItem(CONSENT_KEY) === CONSENT_GRANTED,
    send: (name, params) => {
      sent.push({ name, params })
      return true
    },
    onError: (error) => {
      throw error
    },
  }
  const interact = (at: number) => {
    now = at
    for (const l of listeners.get('pointerdown') ?? []) l({ isTrusted: true })
  }
  return { ports, sent, interact, setNow: (t: number) => (now = t), storage }
}

describe('active-return consent gate', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends nothing for a visitor who has not consented, however long they return', () => {
    const h = harness(null)
    observeActiveReturns(h.ports, ACTIVE_RETURN_POLICY)
    h.interact(0)
    h.interact(ACTIVE_RETURN_POLICY.minimumGapMs + HOUR)
    expect(h.sent).toEqual([])
    expect(h.storage.getItem(`openhelm:analytics:${ACTIVE_RETURN_POLICY.version}`)).toBeNull()
  })

  it('records a first visit and one return once consent is granted', () => {
    const h = harness(CONSENT_GRANTED)
    observeActiveReturns(h.ports, ACTIVE_RETURN_POLICY)
    expect(h.sent.map((e) => e.name)).toEqual([ACTIVE_RETURN_POLICY.firstVisitEvent])
    h.interact(ACTIVE_RETURN_POLICY.minimumGapMs + HOUR)
    h.interact(ACTIVE_RETURN_POLICY.minimumGapMs + HOUR + 1000)
    expect(h.sent.map((e) => e.name)).toEqual([
      ACTIVE_RETURN_POLICY.firstVisitEvent,
      ACTIVE_RETURN_POLICY.returnEvent,
    ])
    expect(h.sent[1].params.oh_return_contract).toBe('active-return-v1')
  })

  it('reads the same consent value the identity boundary reads', () => {
    vi.stubGlobal('window', { localStorage: memoryStorage() })
    expect(analyticsConsented()).toBe(false)
    window.localStorage.setItem(CONSENT_KEY, CONSENT_GRANTED)
    expect(analyticsConsented()).toBe(true)
  })

  it('reports a storage failure to the error port rather than starting a fresh cohort', () => {
    const errors: Error[] = []
    const h = harness(CONSENT_GRANTED)
    const broken: ActiveReturnBrowserPorts = {
      ...h.ports,
      storage: {
        getItem: () => {
          throw new Error('storage blocked')
        },
        setItem: () => {},
      },
      onError: (e) => errors.push(e),
    }
    observeActiveReturns(broken, ACTIVE_RETURN_POLICY)
    expect(h.sent).toEqual([])
    expect(errors.map((e) => e.message)).toEqual(['storage blocked'])
  })
})
