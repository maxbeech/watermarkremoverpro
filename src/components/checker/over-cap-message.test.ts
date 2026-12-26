import { describe, expect, it } from 'vitest'
import { overCapMessage } from './over-cap-message'

// Formatting goes through toLocaleString, as the component does, so the
// expected strings use the same call and stay correct under any runtime locale.
const fmt = (n: number) => n.toLocaleString()

describe('overCapMessage', () => {
  it('states the overage and the cap for one check', () => {
    const message = overCapMessage(250, 1500)
    expect(message, `input overBy=250 wordCap=1500`).toContain(
      `This document is ${fmt(250)} words over the ${fmt(1500)}-word limit for one check.`,
    )
  })

  it('names the next step, because the Run button is disabled over the cap', () => {
    const message = overCapMessage(250, 1500)
    expect(message, `input wordCap=1500`).toContain(`Trim it to ${fmt(1500)} words or fewer to run the check.`)
  })

  it('does not claim the limit depends on an account', () => {
    const message = overCapMessage(1, 1500)
    expect(message, `input overBy=1 wordCap=1500; the account claim was untrue`).not.toMatch(/account/i)
  })

  it('keeps the promise that nothing was truncated or partially analysed', () => {
    const message = overCapMessage(1, 1500)
    expect(message, `input overBy=1 wordCap=1500`).toContain(
      'Nothing has been truncated or partially analysed, because a result measured on part of a document would not describe the document.',
    )
  })

  it('formats a large overage with the same separators as the cap', () => {
    const message = overCapMessage(8500, 1500)
    expect(message, `input overBy=8500 wordCap=1500`).toContain(`This document is ${fmt(8500)} words over`)
  })
})
