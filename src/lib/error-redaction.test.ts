import { describe, expect, it } from 'vitest'
import { redactedError } from './error-redaction'

/**
 * Failure capture must not carry draft text. An engine error that quotes its
 * input is the case this guards: the message must not survive, the name and the
 * stack (frames, not content) must.
 */
describe('redactedError', () => {
  it('drops a message that quotes the document and keeps the name and stack', () => {
    const draft = 'Confidential draft: the merger closes on Friday'
    const original = new TypeError(`cannot parse: ${draft}`)
    const safe = redactedError(original, 'check')
    expect(safe.message).toBe('check_failed: TypeError')
    expect(safe.message).not.toContain('Confidential')
    expect(safe.name).toBe('TypeError')
    expect(safe.stack).toContain('TypeError')
    expect(safe.stack ?? '').not.toContain('Confidential draft')
  })

  it('reports a non-Error thrown value under a generic name, without its text', () => {
    const safe = redactedError('secret pasted text', 'api_check')
    expect(safe.message).toBe('api_check_failed: Error')
    expect(safe.name).toBe('Error')
    expect(JSON.stringify(safe)).not.toContain('secret pasted text')
  })

  it('replaces an unsafe error name that could carry content', () => {
    const weird = new Error('x')
    weird.name = 'Bad name with spaces and the draft'
    const safe = redactedError(weird, 'check')
    expect(safe.name).toBe('Error')
    expect(safe.message).toBe('check_failed: Error')
  })
})

describe('redactedError with a multi-line message', () => {
  it('drops every non-frame line of the message, so text on later lines never reaches Sentry', () => {
    const draft = 'Line one of the draft\nthe second line quotes the secret plan'
    const original = new Error(draft)
    const safe = redactedError(original, 'check')
    expect(safe.stack ?? '').not.toContain('secret plan')
    expect(safe.stack ?? '').not.toContain('Line one')
    expect(safe.message).toBe('check_failed: Error')
  })
})
