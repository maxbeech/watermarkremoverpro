import { describe, expect, it } from 'vitest'
import { BLOG_POSTS } from '@/content/neverprompted/blog-posts'

/**
 * The launch calendar is the thirteen posts dated in the first launch week (two
 * launch posts were merged into the humanizer review on 2026-12-16; see CHANGELOG.md). Later
 * posts are appended to the same list, so the launch assertions filter on that
 * window rather than counting the whole list, and every post, launch or later,
 * must meet the same SEO contract.
 */
const LAUNCH_WINDOW = { from: '2026-10-01', to: '2026-10-07' } as const
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const launchPosts = BLOG_POSTS.filter(
  (post) => post.publishedAt >= LAUNCH_WINDOW.from && post.publishedAt <= LAUNCH_WINDOW.to
)

describe('NeverPrompted launch blog calendar', () => {
  it('ships thirteen distinct launch posts across the three editorial categories', () => {
    expect(launchPosts).toHaveLength(13)
    expect(new Set(launchPosts.map((post) => post.slug)).size).toBe(13)
    expect(new Set(launchPosts.map((post) => post.primaryKeyword)).size).toBe(13)
    expect(new Set(BLOG_POSTS.map((post) => post.category))).toEqual(
      new Set(['Academy', 'News', 'Reviews'])
    )
  })

  it('keeps every post distinct, dated as an ISO date and retaining SEO essentials', () => {
    expect(new Set(BLOG_POSTS.map((post) => post.slug)).size).toBe(BLOG_POSTS.length)
    expect(new Set(BLOG_POSTS.map((post) => post.primaryKeyword)).size).toBe(BLOG_POSTS.length)
    for (const post of BLOG_POSTS) {
      expect(ISO_DATE.test(post.publishedAt)).toBe(true)
      expect(post.publishedAt >= LAUNCH_WINDOW.from).toBe(true)
      expect(post.metaDescription.length).toBeLessThan(155)
      expect(post.heroImage.alt.toLowerCase()).toContain(post.primaryKeyword)
      expect(post.faq.length).toBeGreaterThanOrEqual(3)
      expect(post.internalLinks.length).toBeGreaterThanOrEqual(3)
      expect(post.externalLinks.length).toBeGreaterThanOrEqual(1)
    }
  })
})

describe('AI text converter post (ai-text-converter-what-one-pass-changes)', () => {
  const SLUG = 'ai-text-converter-what-one-pass-changes'
  const post = BLOG_POSTS.find((candidate) => candidate.slug === SLUG)

  /** Every prose string in the post, so the word count matches what a reader sees. */
  const proseWords = (): number => {
    if (!post) return 0
    const strings = [
      ...post.intro,
      ...post.takeaways,
      ...post.sections.flatMap((section) => [section.heading, ...section.body]),
      ...post.faq.flatMap((item) => [item.question, item.answer]),
      ...post.pitfalls,
    ]
    return strings.join(' ').split(/\s+/).filter(Boolean).length
  }

  it('is in the post list, dated after the launch week and keyed on its primary term', () => {
    expect(post, `expected a post with slug ${SLUG} in BLOG_POSTS`).toBeDefined()
    expect(post?.primaryKeyword).toBe('ai text converter')
    expect((post?.publishedAt ?? '') > LAUNCH_WINDOW.to).toBe(true)
    expect(post?.title.toLowerCase()).toContain('ai text converter')
    expect(post?.h1.toLowerCase()).toContain('ai text converter')
  })

  it('keeps the introduction to the 120-word Problem, Promise, Proof limit', () => {
    const introWords = post?.intro.join(' ').split(/\s+/).filter(Boolean).length ?? 0
    expect(introWords, `intro word count for ${SLUG}`).toBeLessThanOrEqual(120)
  })

  it('runs 1,200 to 2,500 words with one table and the link and FAQ counts the brief sets', () => {
    const words = proseWords()
    expect(words, `prose word count for ${SLUG}`).toBeGreaterThanOrEqual(1200)
    expect(words, `prose word count for ${SLUG}`).toBeLessThanOrEqual(2500)
    expect(post?.table).toBeDefined()
    expect(post?.table?.rows.every((row) => row.length === post?.table?.headers.length)).toBe(true)
    expect(post?.faq.length).toBeGreaterThanOrEqual(3)
    expect(post?.faq.length).toBeLessThanOrEqual(5)
    expect(post?.internalLinks.length).toBeGreaterThanOrEqual(3)
    expect(post?.internalLinks.length).toBeLessThanOrEqual(6)
    expect(post?.externalLinks.length).toBeGreaterThanOrEqual(2)
    expect(post?.externalLinks.length).toBeLessThanOrEqual(5)
  })

  it('states figures in the takeaways that match the table it prints', () => {
    const stockRow = post?.table?.rows.find((row) => row[0].startsWith('Stock phrases'))
    expect(stockRow, 'a stock-phrase row in the table').toBeDefined()
    // Takeaway: "fell from nine to four, or to two at the strongest setting".
    expect(stockRow?.slice(1)).toEqual(['9', '4', '4', '2'])
    const statRow = post?.table?.rows.find((row) => row[0].startsWith('Green fraction'))
    // Takeaway: "read 53.6% green".
    expect(statRow?.[1]).toContain('53.6%')
  })
})
