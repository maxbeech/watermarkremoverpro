import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * The 2026-12-23 NeverPrompted REFRESH pass (see CHANGELOG.md). Two posts were
 * refreshed: the why-AI-writing post gained a sourced paragraph and a link to
 * the humanizer review, and the humanizer review gained internal links. These
 * checks pin that outcome so a later edit cannot quietly drop the citation or
 * leave an internal link pointing at a route that does not exist. Failures
 * name the file and the offending reference.
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

/** Return the source text of one post entry, from its slug line to the next post. */
function postBlock(source: string, slug: string): string {
  const start = source.indexOf(`slug: "${slug}"`)
  expect(start, `expected a post with slug ${slug} in blog-posts.ts`).toBeGreaterThan(-1)
  const next = source.indexOf('slug: "', start + 1)
  return source.slice(start, next === -1 ? undefined : next)
}

const POSTS = read('src/content/neverprompted/blog-posts.ts')
const GUIDES = read('src/content/neverprompted/guides.ts')

describe('NeverPrompted refresh: why-AI-writing post carries the sourced evidence', () => {
  const block = postBlock(POSTS, 'why-ai-writing-sounds-like-ai')

  it('cites the Kobak et al. Science Advances paper and its 13.5% estimate', () => {
    expect(block, 'expected the Kobak arXiv link in externalLinks').toContain('https://arxiv.org/abs/2406.07016')
    expect(block, 'expected the 13.5% estimate in the body').toContain('at least 13.5% of 2024 abstracts')
    expect(block, 'expected the 15 million abstract count in the body').toContain('more than 15 million PubMed abstracts')
  })

  it('links to the humanizer review as an internal link', () => {
    expect(block, 'expected an internalLinks entry for the humanizer review').toContain('href: "/blog/ai-humanizer-tools-compared-2026"')
  })
})

describe('NeverPrompted refresh: humanizer review links into the site', () => {
  const block = postBlock(POSTS, 'ai-humanizer-tools-compared-2026')

  it('links to the checker, the why-AI post, and the how-it-works guide', () => {
    expect(block, 'expected a link to /check').toContain('href: "/check"')
    expect(block, 'expected a link to the why-AI post').toContain('href: "/blog/why-ai-writing-sounds-like-ai"')
    expect(block, 'expected a link to the how-it-works guide').toContain('href: "/guide/neverprompted-how-it-actually-works"')
  })

  it('every internal link it adds resolves to a real route or post', () => {
    expect(existsSync(join(ROOT, 'src/app/(site)/check/page.tsx')), 'expected the /check route').toBe(true)
    expect(GUIDES, 'expected the how-it-works guide slug in guides.ts').toContain("slug: 'neverprompted-how-it-actually-works'")
    expect(POSTS, 'expected the why-AI post slug in blog-posts.ts').toContain('slug: "why-ai-writing-sounds-like-ai"')
  })
})
