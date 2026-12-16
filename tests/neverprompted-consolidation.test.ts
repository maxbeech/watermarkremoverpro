import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * The NeverPrompted content lifecycle pass (see CHANGELOG.md) merged three
 * pages into surviving ones. These checks pin that outcome so a later edit
 * cannot quietly bring a merged page back, leave an internal link pointing at
 * it, or drop its 301. Failures name the file and the offending reference.
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8')

/** Each loser maps to the surviving path it must 301 to. */
const MERGES: Array<{ loser: string; survivor: string }> = [
  { loser: '/guide/does-chatgpt-watermark-its-text', survivor: '/guide/what-is-textgrain' },
  { loser: '/blog/ai-paraphrasing-tool-what-good-editing-looks-like', survivor: '/blog/ai-humanizer-tools-compared-2026' },
  { loser: '/blog/ai-to-human-text-what-to-change-first', survivor: '/blog/ai-humanizer-tools-compared-2026' },
]

/** Every source file that can carry an internal link or a slug. */
function sourceFiles(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`
    return statSync(join(ROOT, rel)).isDirectory() ? sourceFiles(rel) : [rel]
  }).filter((rel) => /\.(ts|tsx)$/.test(rel) && !rel.includes('.test.'))
}

describe('NeverPrompted consolidation: merged pages are gone and survivors carry them', () => {
  it('keeps the surviving TextGrain guide and humanizer review in the content source', () => {
    const guides = read('src/content/neverprompted/guides.ts')
    const posts = read('src/content/neverprompted/blog-posts.ts')
    expect(guides, 'expected the what-is-textgrain guide').toContain("slug: 'what-is-textgrain'")
    expect(posts, 'expected the humanizer review').toContain('slug: "ai-humanizer-tools-compared-2026"')
  })

  for (const { loser } of MERGES) {
    const slug = loser.split('/').pop()!
    it(`no longer publishes ${loser} as a page or post`, () => {
      const files = [
        'src/content/neverprompted/guides.ts',
        'src/content/neverprompted/blog-posts.ts',
        'src/content/neverprompted/blog-posts-additions.ts',
      ]
      for (const rel of files) {
        const text = read(rel)
        expect(text, `${rel} must not define ${slug}`).not.toMatch(new RegExp(`slug:\\s*['"]${slug}['"]`))
      }
    })
  }

  it('the surviving TextGrain guide absorbed the merged sections and FAQ questions', () => {
    const guides = read('src/content/neverprompted/guides.ts')
    expect(guides, 'expected the editing-routine section from the merged guide').toContain("heading: 'The sensible editing routine'")
    expect(guides, 'expected the identity FAQ from the merged guide').toContain("question: 'Does the textGrain watermark identify me?'")
    expect(guides, 'expected the free-detector FAQ from the merged guide').toContain("question: 'Is there a free tool to detect textGrain?'")
  })

  it('the surviving humanizer review absorbed the merged paraphrasing and first-edit material', () => {
    const posts = read('src/content/neverprompted/blog-posts.ts')
    expect(posts, 'expected the paraphrasing section from the merged posts').toContain('id: "paraphrasing-and-the-first-edit"')
  })

  it('no NeverPrompted source links internally to a merged page', () => {
    const offenders: string[] = []
    const dirs = ['src/content', 'src/components']
    for (const dir of dirs) {
      for (const rel of sourceFiles(dir)) {
        const text = read(rel)
        for (const { loser } of MERGES) {
          if (text.includes(loser)) offenders.push(`${rel} -> ${loser}`)
        }
      }
    }
    expect(offenders, `internal links still point at merged pages: ${offenders.join(', ')}`).toEqual([])
  })

  it('every merged page has a 301 to its survivor in next.config.ts, without a chain', () => {
    const config = read('next.config.ts')
    for (const { loser, survivor } of MERGES) {
      const index = config.indexOf(`'${loser}'`)
      expect(index, `expected a redirect rule from ${loser} in next.config.ts`).toBeGreaterThanOrEqual(0)
      const rule = config.slice(index, config.indexOf(']', index))
      expect(rule, `expected ${loser} to redirect straight to ${survivor}`).toContain(`'${survivor}'`)
    }
    // The 301 map is built as [source, destination] pairs and mapped to statusCode 301.
    expect(config, 'expected the NeverPrompted legacy map to answer 301').toContain('statusCode: 301')
  })
})
