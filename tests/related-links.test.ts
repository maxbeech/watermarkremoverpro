import { describe, expect, it } from 'vitest'
import { POPULAR_LINKS } from '@/content/footer-links'
import { GRAPHS, clusteredKeys, relatedKeys } from '@/content/related'
import { SEO_OVERRIDES } from '@/content/seo-overrides'
import { LONG_TAIL_PAGES as WRP_PAGES } from '@/content/watermarkremoverpro/pages'
import { BLOG_POSTS_A } from '@/content/watermarkremoverpro/blog-posts-a'
import { BLOG_POSTS_B } from '@/content/watermarkremoverpro/blog-posts-b'
import { BLOG_POSTS_C } from '@/content/watermarkremoverpro/blog-posts-c'
import { LONG_TAIL_PAGES as NP_PAGES } from '@/content/neverprompted/pages'
import { BLOG_POSTS as NP_POSTS } from '@/content/neverprompted/blog-posts'
import type { BlogPost } from '@/content/blog-types'
import type { LongTailPage } from '@/content/pages-types'
import { DESCRIPTION_BUDGET, TITLE_BUDGET, resolveTitle, stripBrandTail } from '@/lib/seo-title'
import type { BrandId } from '@/lib/site'

/**
 * Both brands share one codebase and the build picks one at a time, so the
 * tests read each brand's content directly instead of through the build-time
 * selector in src/content/blog.ts.
 */
const BRANDS: Record<BrandId, { name: string; posts: BlogPost[]; pages: LongTailPage[] }> = {
  watermarkremoverpro: {
    name: 'WatermarkRemoverPro',
    posts: [...BLOG_POSTS_A, ...BLOG_POSTS_B, ...BLOG_POSTS_C],
    pages: WRP_PAGES,
  },
  neverprompted: { name: 'NeverPrompted', posts: NP_POSTS, pages: NP_PAGES },
}

const FIXED = new Set([
  '/', '/rewrite', '/check', '/calibrator', '/method', '/verify', '/limits', '/pricing',
  '/docs', '/docs/api', '/docs/mcp', '/for', '/vs', '/guide', '/in', '/blog', '/privacy', '/terms',
])

function keysFor(brand: BrandId): Set<string> {
  const { posts, pages } = BRANDS[brand]
  return new Set([
    ...posts.map((p) => `blog:${p.slug}`),
    ...pages.map((p) => `${p.group}:${p.slug}`),
  ])
}

function hrefsFor(brand: BrandId): Set<string> {
  const hrefs = new Set(FIXED)
  for (const k of keysFor(brand)) hrefs.add(`/${k.replace(':', '/')}`)
  return hrefs
}

for (const brand of Object.keys(BRANDS) as BrandId[]) {
  const { name, posts, pages } = BRANDS[brand]
  const keys = keysFor(brand)
  const graph = GRAPHS[brand]

  describe(`${name}: related reading`, () => {
    it('only names pages that exist', () => {
      const missing = clusteredKeys(graph).filter((k) => !keys.has(k))
      expect(missing, `cluster keys with no page: ${missing.join(', ')}`).toEqual([])
    })

    it('gives every page at least three related pages and never itself', () => {
      const thin: string[] = []
      for (const key of keys) {
        const related = relatedKeys(graph, key, (k) => keys.has(k))
        if (related.length < 3) thin.push(`${key} (${related.length})`)
        expect(related).not.toContain(key)
      }
      expect(thin, `pages with fewer than three related pages: ${thin.join(', ')}`).toEqual([])
    })

    it('keeps every hand-written internal link on a page that exists', () => {
      const hrefs = hrefsFor(brand)
      const broken: string[] = []
      for (const post of posts) {
        for (const l of post.internalLinks) {
          if (!hrefs.has(l.href.split('#')[0])) broken.push(`blog/${post.slug} -> ${l.href}`)
        }
      }
      expect(broken).toEqual([])
    })

    it('shows a footer popular-pages row that only links to pages on this brand', () => {
      const hrefs = hrefsFor(brand)
      const broken = POPULAR_LINKS[brand].filter((l) => !hrefs.has(l.href)).map((l) => l.href)
      expect(broken, `footer links that 404 on ${name}`).toEqual([])
    })
  })

  describe(`${name}: search titles and snippets`, () => {
    const overrides = SEO_OVERRIDES[brand]

    it('has overrides only for pages that exist', () => {
      const unknown = Object.keys(overrides).filter((k) => !keys.has(k.replace('/', ':')))
      expect(unknown).toEqual([])
    })

    const effective = [
      ...posts.map((p) => ({
        key: `blog/${p.slug}`,
        title: overrides[`blog/${p.slug}`]?.title ?? p.title,
        description: overrides[`blog/${p.slug}`]?.description ?? p.metaDescription,
      })),
      ...pages.map((p) => ({
        key: `${p.group}/${p.slug}`,
        title: overrides[`${p.group}/${p.slug}`]?.title ?? p.metaTitle,
        description: overrides[`${p.group}/${p.slug}`]?.description ?? p.metaDescription,
      })),
    ]

    it(`keeps every search title within ${TITLE_BUDGET} characters, without a doubled brand`, () => {
      const bad = effective
        .map((e) => ({ key: e.key, shown: resolveTitle(e.title, name) }))
        .filter((e) => e.shown.length > TITLE_BUDGET || e.shown.split(name).length > 2)
        .map((e) => `${e.key}: ${e.shown} (${e.shown.length})`)
      expect(bad).toEqual([])
    })

    it(`keeps every snippet between 90 and ${DESCRIPTION_BUDGET} characters`, () => {
      const bad = effective
        .filter((e) => e.description.length > DESCRIPTION_BUDGET || e.description.length < 90)
        .map((e) => `${e.key} (${e.description.length})`)
      expect(bad).toEqual([])
    })

    it('uses a distinct title on every page', () => {
      const seen = new Map<string, string>()
      const clashes: string[] = []
      for (const e of effective) {
        const shown = resolveTitle(e.title, name).toLowerCase()
        const other = seen.get(shown)
        if (other) clashes.push(`${other} and ${e.key}`)
        seen.set(shown, e.key)
      }
      expect(clashes).toEqual([])
    })

    it('uses no em dashes in search copy', () => {
      const bad = effective.filter((e) => /\u2014/.test(e.title + e.description)).map((e) => e.key)
      expect(bad).toEqual([])
    })
  })
}

describe('seo-title helpers', () => {
  it('strips a hand-written brand tail', () => {
    expect(stripBrandTail('A real checklist | NeverPrompted', 'NeverPrompted')).toBe('A real checklist')
    expect(stripBrandTail('A real checklist', 'NeverPrompted')).toBe('A real checklist')
  })

  it('adds the brand only when the whole title still fits', () => {
    expect(resolveTitle('Short title', 'NeverPrompted')).toBe('Short title · NeverPrompted')
    const long = 'A title that is long enough to push the brand suffix past the limit'
    expect(resolveTitle(long, 'NeverPrompted')).toBe(long)
  })
})
