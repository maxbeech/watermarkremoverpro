import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { LONG_TAIL_PAGES } from '@/content/watermarkremoverpro/pages'

const pricingSource = readFileSync(
  fileURLToPath(new URL('../src/app/(site)/pricing/page.tsx', import.meta.url)),
  'utf8',
)

describe('WatermarkRemoverPro content lifecycle refresh', () => {
  it('keeps the Originality.ai comparison current and sourced', () => {
    const page = LONG_TAIL_PAGES.find((candidate) => candidate.slug === 'originality-ai')

    expect(page, 'Originality.ai comparison should remain in the content set').toBeDefined()
    expect(page?.metaTitle).toContain('AI Detection Compared')
    expect(page?.metaDescription).toContain('plagiarism and content checks')
    expect(page?.sections.flatMap((section) => section.body).join(' ')).toContain('December 2026')
    expect(page?.sections.flatMap((section) => section.body).join(' ')).toContain(
      'https://originality.ai/blog/introducing-originality-5-0-and-max',
    )
  })

  it('states the current Pro price and unavailable checkout in pricing metadata and UI', () => {
    expect(pricingSource).toContain('Pro is £${PLANS.pro.price} per month')
    expect(pricingSource).toContain("note={billingLive ? 'per month' : 'per month · unavailable'}")
    expect(pricingSource).toContain('Paid plans are not yet purchasable on this deployment.')
  })
})
