import type { BrandId } from '@/lib/site'

/**
 * Related-reading graph for the blog and the long-tail pages.
 *
 * Before this existed, only blog posts linked onward (by hand, 3 to 6 links
 * each) and the /for, /vs, /guide and /in pages linked to nothing but their
 * index. Pages sat one click from the hub and no click from each other, which is
 * the pattern that keeps a young site's guides at position 40 to 90.
 *
 * The data is a list of topic clusters per brand. A page's related set is every
 * other page that shares a cluster with it, ranked by how many clusters they
 * share, with pages that Search Console shows are close to page one listed
 * first so the strongest pages hand authority to the ones that need it. Keys
 * are `<kind>:<slug>`, where kind is blog, for, vs, guide or in.
 */

export type RelatedKind = 'blog' | 'for' | 'vs' | 'guide' | 'in'

export interface BrandGraph {
  clusters: Record<string, string[]>
  /**
   * Pages with search impressions but an average position past 8, from the
   * 90 days to 2026-12-10. They sort first among equally related pages.
   */
  lift: string[]
}

export const KIND_LABEL: Record<RelatedKind, string> = {
  blog: 'From the blog',
  guide: 'Guides',
  vs: 'Comparisons',
  for: 'Who it is for',
  in: 'Languages',
}

export const KIND_HUB: Record<RelatedKind, { href: string; label: string }> = {
  blog: { href: '/blog', label: 'All blog posts' },
  guide: { href: '/guide', label: 'All guides' },
  vs: { href: '/vs', label: 'All comparisons' },
  for: { href: '/for', label: 'Who it is for' },
  in: { href: '/in', label: 'All languages' },
}

export const GRAPHS: Record<BrandId, BrandGraph> = {
  watermarkremoverpro: {
    clusters: {
      chatgptWatermark: [
        'guide:chatgpt-watermark',
        'guide:textgrain',
        'guide:remove-chatgpt-watermark',
        'guide:chatgpt-vs-claude-watermark',
        'guide:textgrain-vs-synthid',
        'guide:does-editing-remove-a-watermark',
        'blog:openai-chatgpt-text-watermark-eu-textgrain',
        'blog:green-list-watermarking-explained',
        'guide:eu-ai-act-article-50',
      ],
      claudeAndEu: [
        'guide:claude-ai-watermark',
        'blog:claude-ai-watermark-anthropic-provenance-mark',
        'guide:chatgpt-vs-claude-watermark',
        'guide:eu-ai-act-article-50',
        'blog:eu-ai-act-article-50-deadline-explained',
        'for:journalists',
        'for:grant-and-bid-writers',
      ],
      watermarkMechanics: [
        'blog:what-is-an-ai-watermark-detector',
        'blog:green-list-watermarking-explained',
        'guide:what-a-confidence-band-means',
        'guide:claude-ai-watermark',
        'guide:does-editing-remove-a-watermark',
        'blog:per-language-ai-detection-accuracy',
        'in:english',
        'in:spanish',
        'in:french',
        'in:german',
        'in:portuguese',
      ],
      falsePositives: [
        'guide:ai-detection-false-positive',
        'blog:gptzero-review-false-positives',
        'blog:turnitin-ai-false-positive-how-to-check',
        'blog:turnitin-ai-detector-vs-watermarkremoverpro',
        'blog:complete-guide-appealing-ai-plagiarism-accusation',
        'blog:freelance-writers-losing-contracts-ai-detector-errors',
        'blog:5-things-ai-detector-report-should-tell-you',
        'guide:prove-you-wrote-it',
        'guide:what-a-confidence-band-means',
        'for:university-students',
        'for:freelance-writers',
        'for:non-native-english-writers',
      ],
      detectorComparisons: [
        'blog:ai-detector-comparison-2026',
        'blog:gptzero-review-false-positives',
        'blog:turnitin-ai-detector-vs-watermarkremoverpro',
        'blog:5-things-ai-detector-report-should-tell-you',
        'blog:per-language-ai-detection-accuracy',
        'vs:originality-ai',
        'vs:ai-humanizer-tools',
      ],
      rewriteAndHumanizers: [
        'blog:can-a-rewrite-reduce-ai-detection',
        'blog:can-you-make-ai-text-undetectable',
        'blog:ai-paraphrasing-tool-detection-risk',
        'guide:ai-humanizer-how-it-actually-works',
        'guide:does-an-ai-humanizer-help-with-turnitin',
        'guide:does-editing-remove-a-watermark',
        'guide:remove-chatgpt-watermark',
        'vs:ai-humanizer-tools',
      ],
      developers: [
        'blog:how-to-use-the-watermarkremoverpro-api',
        'blog:mcp-ai-provenance-tool-agent-disclosure',
        'blog:what-is-an-ai-watermark-detector',
        'blog:green-list-watermarking-explained',
        'guide:what-a-confidence-band-means',
      ],
    },
    lift: [
      'blog:gptzero-review-false-positives',
      'blog:turnitin-ai-false-positive-how-to-check',
      'guide:textgrain',
      'blog:can-a-rewrite-reduce-ai-detection',
      'blog:per-language-ai-detection-accuracy',
      'blog:what-is-an-ai-watermark-detector',
      'guide:chatgpt-watermark',
    ],
  },

  neverprompted: {
    clusters: {
      chatgptWatermark: [
        'guide:does-chatgpt-watermark-its-text',
        'guide:what-is-textgrain',
        'guide:how-to-remove-chatgpt-watermark-from-text',
        'blog:chatgpt-hidden-watermark-europe-your-writing',
        'for:writers-in-the-eu',
      ],
      soundsLikeAi: [
        'blog:why-ai-writing-sounds-like-ai',
        'guide:does-my-writing-sound-like-ai',
        'guide:ai-tells-that-give-away-generated-text',
        'guide:how-to-make-ai-text-sound-human',
        'blog:how-to-make-ai-text-sound-human',
        'blog:ai-to-human-text-what-to-change-first',
        'blog:sentence-changer-when-to-rewrite-a-sentence',
        'blog:word-rewriter-preserve-your-meaning',
        'blog:ai-paraphrasing-tool-what-good-editing-looks-like',
        'blog:ai-text-converter-what-one-pass-changes',
      ],
      writersAtWork: [
        'for:content-marketers',
        'for:linkedin-and-social-writers',
        'for:freelance-copywriters',
        'for:bloggers-and-seo-writers',
        'for:non-native-english-professionals',
        'guide:does-my-writing-sound-like-ai',
        'guide:how-to-make-ai-text-sound-human',
        'blog:does-google-penalize-ai-written-content',
      ],
      flaggedAsAi: [
        'guide:why-does-my-writing-get-flagged-as-ai',
        'guide:why-does-grammarly-flag-my-writing-as-ai',
        'vs:grammarly',
        'blog:why-does-my-essay-get-flagged-as-ai',
        'blog:ai-writing-detector-results-how-to-read-them',
        'blog:the-turing-test-vs-ai-detection-today',
        'blog:bypass-ai-detector-what-an-honest-tool-can-do',
      ],
      students: [
        'guide:turnitin-ai-humaniser-guide',
        'blog:turnitin-ai-humanizer-what-students-need-to-know',
        'guide:make-your-essay-sound-more-human',
        'blog:why-does-my-essay-get-flagged-as-ai',
        'for:students-before-submitting',
        'guide:why-does-my-writing-get-flagged-as-ai',
      ],
      humanizerTools: [
        'blog:ai-humanizer-tools-compared-2026',
        'vs:quillbot',
        'vs:undetectable-ai',
        'vs:stealthgpt',
        'vs:hix-bypass',
        'vs:grammarly',
        'blog:free-ai-humanizer-privacy-checklist',
        'blog:bypass-ai-detector-what-an-honest-tool-can-do',
        'guide:neverprompted-how-it-actually-works',
      ],
      googleAndSearch: [
        'blog:does-google-penalize-ai-written-content',
        'for:bloggers-and-seo-writers',
        'for:content-marketers',
        'blog:why-ai-writing-sounds-like-ai',
        'guide:ai-tells-that-give-away-generated-text',
      ],
      languages: [
        'in:english',
        'in:spanish',
        'in:french',
        'in:german',
        'in:portuguese',
        'guide:neverprompted-how-it-actually-works',
        'for:non-native-english-professionals',
        'blog:why-ai-writing-sounds-like-ai',
      ],
    },
    lift: [
      'guide:does-chatgpt-watermark-its-text',
      'guide:how-to-remove-chatgpt-watermark-from-text',
      'guide:what-is-textgrain',
      'guide:does-my-writing-sound-like-ai',
      'guide:why-does-grammarly-flag-my-writing-as-ai',
      'blog:ai-humanizer-tools-compared-2026',
      'blog:chatgpt-hidden-watermark-europe-your-writing',
      'blog:why-ai-writing-sounds-like-ai',
      'blog:does-google-penalize-ai-written-content',
    ],
  },
}

export const pageKey = (kind: RelatedKind, slug: string) => `${kind}:${slug}`

export function parseKey(key: string): { kind: RelatedKind; slug: string } {
  const i = key.indexOf(':')
  return { kind: key.slice(0, i) as RelatedKind, slug: key.slice(i + 1) }
}

export interface RelatedOptions {
  /** At most this many related pages in total. */
  limit?: number
  /** At most this many from any one kind, so a guide page is not all guides. */
  perKind?: number
}

/**
 * Related pages for one page: those sharing a cluster, most clusters first,
 * then lift pages first, then in cluster order. `exists` filters keys that do
 * not resolve to a real page (the test asserts none are dropped).
 */
export function relatedKeys(
  graph: BrandGraph,
  key: string,
  exists: (key: string) => boolean,
  { limit = 6, perKind = 3 }: RelatedOptions = {}
): string[] {
  const score = new Map<string, number>()
  const order = new Map<string, number>()
  let n = 0
  for (const members of Object.values(graph.clusters)) {
    if (!members.includes(key)) continue
    for (const other of members) {
      if (other === key || !exists(other)) continue
      score.set(other, (score.get(other) ?? 0) + 1)
      if (!order.has(other)) order.set(other, n++)
    }
  }
  const ranked = [...score.keys()].sort((a, b) => {
    const byScore = score.get(b)! - score.get(a)!
    if (byScore) return byScore
    const byLift = Number(graph.lift.includes(b)) - Number(graph.lift.includes(a))
    if (byLift) return byLift
    return order.get(a)! - order.get(b)!
  })
  const perKindCount = new Map<RelatedKind, number>()
  const out: string[] = []
  for (const k of ranked) {
    const { kind } = parseKey(k)
    if ((perKindCount.get(kind) ?? 0) >= perKind) continue
    perKindCount.set(kind, (perKindCount.get(kind) ?? 0) + 1)
    out.push(k)
    if (out.length >= limit) break
  }
  return out
}

/** Every key mentioned in a brand's clusters or lift list. */
export function clusteredKeys(graph: BrandGraph): string[] {
  return [...new Set([...Object.values(graph.clusters).flat(), ...graph.lift])]
}
