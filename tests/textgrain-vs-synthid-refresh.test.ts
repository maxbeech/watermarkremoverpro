import { describe, expect, it } from 'vitest'
import { LONG_TAIL_PAGES } from '@/content/pages'

/**
 * The 2026-11-20 lifecycle pass refreshed `/guide/textgrain-vs-synthid`
 * (Position 15.5, 10 impressions, REFRESH verdict). The refresh states what
 * Anthropic has said about its own mark, with the reporting it rests on, and
 * marks the single-source mechanism comparison as unverified against OpenAI's
 * technical report. The earlier copy called the Anthropic mark "reported to be
 * built on" SynthID without a source. These checks pin that wording.
 * See CHANGELOG.md.
 */

const SLUG = 'textgrain-vs-synthid'

function getPage() {
  const page = LONG_TAIL_PAGES.find((p) => p.group === 'guide' && p.slug === SLUG)
  if (!page) throw new Error(`guide page "${SLUG}" is missing from LONG_TAIL_PAGES`)
  return page
}

/** Every string a visitor or a search snippet can read from this page. */
function allText(page: ReturnType<typeof getPage>): string {
  return [
    page.metaTitle,
    page.metaDescription,
    page.intro,
    ...page.sections.flatMap((s) => [s.heading, ...s.body]),
    ...page.faq.flatMap((f) => [f.question, f.answer]),
  ].join('\n')
}

describe('guide/textgrain-vs-synthid: refreshed sourcing', () => {
  it('drops the unsourced "reported to be built on it" wording from the intro', () => {
    const page = getPage()
    expect(page.intro, 'intro must not keep the unsourced claim').not.toContain('is reported to be built on it')
    expect(page.intro).toContain('described by Anthropic as a version of that SynthID-Text approach')
  })

  it('carries a section on what Anthropic has said about its mark, with coverage links', () => {
    const page = getPage()
    const section = page.sections.find((s) => s.heading === 'What Anthropic has said about its mark')
    expect(section, 'Anthropic section must exist').toBeDefined()
    const body = section!.body.join(' ')
    expect(body).toContain('https://techcrunch.com/2026/08/11/anthropic-says-it-will-watermark-text-generated-by-its-ai-models/')
    expect(body).toContain('cannot tell “Claude wrote this” apart from “Claude heavily edited this”')
    expect(body).toContain('Anthropic’s own pages are the authority on scope and rollout.')
  })

  it('flags the textGrain mechanism as a single-source summary not yet checked against the report', () => {
    const page = getPage()
    const section = page.sections.find((s) => s.heading === 'Same family, different implementations')
    expect(section, 'implementations section must exist').toBeDefined()
    const body = section!.body.join(' ')
    expect(body).toContain('According to one secondary summary of OpenAI’s technical report')
    expect(body).toContain('has not been checked against the report itself')
  })

  it('makes no claim that a mark identifies a user or is proof of authorship', () => {
    const text = allText(getPage())
    expect(text).toContain('a mark does not identify a user')
  })

  it('contains no em dashes in the refreshed copy', () => {
    const text = allText(getPage())
    expect(text, 'em dash in refreshed copy').not.toContain('\u2014')
  })
})
