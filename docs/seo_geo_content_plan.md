# WatermarkRemoverPro: SEO/GEO Content Plan

Materialised 2026-08-12 (Stage 5, content engine launch) from the live keyword
research recorded in the Product Pipeline row's Feature Spec during prep
(2026-08-11). No live keyword-research tool was available in that prep
session, so nothing beyond the figures below is asserted. Any keyword or
volume not listed here is unverified and must be treated as such. Do not
invent volumes.

## Verified buyer-intent cluster

Source: Google Ads keyword data, dated 2026-08-11, cited in the idea record.

| Keyword | Volume (mo) | Notes |
|---|---|---|
| ai watermark detector | 390 | Low bid, $0.54, below the $1 floor alone |
| turnitin ai false positive | 140 | |
| ai detection false positive | 40 | |
| ai detector api | 50 | Strongest commercial intent, $1.60–$7.28 bid |
| claude ai watermark | 10 | |

Combined winnable cluster: **~630/mo today**.

## 12-month growth case

Documented driver: EU AI Act Article 50 compliance deadline (2026-11-02),
coinciding with Anthropic's provenance-mark rollout being announced/covered
the same day this research was run. Projected trajectory: **~3,150/mo**
within 12 months as Article 50 awareness spreads and provenance-mark checking
becomes a routine step in AI-use disputes.

## Explicitly disqualified terms

Large volume, but the wrong job for this product. Never target these as a
primary buyer keyword:

| Keyword | Volume (mo) | Why disqualified |
|---|---|---|
| gptzero | 450,000 | Competitor brand term |
| ai content detector | 18,100 | Accuser-side screening-of-others, which is Learnaway's job, not this product's |

`ai humanizer` moved out of this table on 2026-09-04 (see below): the product
pivoted to offer a real, honestly-described evidence-reduction feature, so
the term is no longer disqualified by product scope, only by the specific
"guaranteed undetectable" framing competitors use for it, which this
product's claims policy rules out regardless of keyword.

## 2026-09-04: the "ai humanizer" cluster, re-verified live

Materialised for the rewrite-engine pivot (`docs/REWRITE_PHILOSOPHY.md`).
Source: Google Ads Keyword Planner (`google_ads_keyword_metrics` /
`google_ads_keyword_ideas`), US geo target, queried live this session. Every
figure below is `avgMonthlySearches` from that live call, not carried over
from the 2026-08-11 research or invented. The old August figure for `ai
humanizer` (823,000) is independently reconfirmed by this call, not assumed.

| Keyword | Volume (mo) | Competition | Note |
|---|---|---|---|
| ai humanizer | 823,000 | Medium | The head term. Real intent: avoid a false-positive AI-detection flag. Competitors overclaim "100% undetectable" here; this product's claims policy (`tests/product-constraints.test.ts`) forbids that framing regardless of the keyword's own intent, so any page targeting this term must name and defuse the overclaim, not repeat it. |
| ai humanizer free | 90,500 | Medium | Pairs with the Free tier's unlimited-use, no-signup rewrite. |
| humanize ai text | 33,100 | Low | Lower competition than the head term; a genuine secondary-page target. |
| ai writing detector | 27,100 | Medium | Detection-side variant of the existing verified cluster; already implicitly covered by `/check` and `/method`. |
| best ai humanizer | 12,100 | Medium | Comparison-intent; a `/vs/*`-shaped page is the right format. |
| ai paraphrasing tool | 1,600 | Low | Adjacent job; lowest competition in this set. |
| ai text humanizer free | 1,000 | Medium | Long-tail of `ai humanizer free`. |
| bypass ai detector | 880 | Medium | Evasion-framed; a page targeting this must reframe toward the honest job (reduce false-positive risk on your own writing), consistent with the conservative-claims decision, not chase the evasion framing itself. |
| ai detector bypass | 480 | Medium | Same term, reordered; not a separate page. |
| remove ai detection | 480 | Medium | "Remove" is banned from this product's own claims vocabulary (`REWRITE_LIMITS` says "reduce," never "remove"); a page can target the keyword in its SEO metadata while the on-page copy still says "reduce." |
| turnitin ai humanizer | 480 | Medium | Directly serves the existing `/for/university-students` audience; natural internal link target. |
| make ai text undetectable | 260 | Medium | "Undetectable" is exactly the claim this product's tests forbid; a page here must lead by naming and rejecting that promise (the plan's "defuse the overclaim in the H1" pattern), not use it as the H1 itself. |
| reduce ai detection | 40 | Medium | Smallest volume, but the only phrase in this table that already matches the product's own claims language verbatim; good internal-anchor-text target even without being a standalone page. |
| chatgpt detector bypass, ai humanizer online, undetectable ai, stealthgpt | ~10-50 or no data | n/a | Too small or brand terms (competitor names); not page targets. |

Combined re-verified cluster actually worth a page: **~130,000/mo**
(`ai humanizer` + `ai humanizer free` + `humanize ai text` + `best ai
humanizer`, the four terms over 10,000/mo with real, own-writing intent this
product can honestly serve), separate from the existing verified detection
cluster (~630/mo, EU AI Act-driven) documented above, which is unaffected by
this addition.

### Honest-claims pattern for this cluster specifically

Every page targeting a term in this table follows the same rule already used
for the head term: name the competitor overclaim in the page itself (most
competitors in this space explicitly promise "100% undetectable" or
"guaranteed to pass," which `docs/REWRITE_PHILOSOPHY.md` and
`tests/product-constraints.test.ts` forbid this product from claiming), then
explain what is actually being measured and changed. This is the same
pattern already used for `/vs/*` pages against detector competitors, applied
to humanizer competitors instead.

### Shipped from this cluster (2026-09-04)

- `/guide/ai-humanizer-how-it-actually-works` (targets `ai humanizer`,
  `humanize ai text`).
- `/vs/ai-humanizer-tools` (targets `best ai humanizer`; names QuillBot,
  Undetectable.ai and StealthGPT as the real, well-known products in this
  category). `COMPARISON_SEEDS` in `src/content/pages.ts` gained a `kind:
  'humanizer'` branch alongside the original `'detector'` template, since the
  fixed "neither can prove who wrote a document" template text assumed a
  classifier competitor.

Also shipped: `/guide/does-an-ai-humanizer-help-with-turnitin` (targets
`turnitin ai humanizer`, 480/mo; serves the existing `/for/university-students`
audience directly, and is explicit that reducing detectable evidence is not
the same question as academic-integrity compliance, consistent with the
FAQ answer already on that audience page). `ai humanizer free` (90,500/mo)
deliberately did not get its own page: it is the second-highest-volume term
in this cluster, but a near-duplicate second guide page targeting
near-identical intent to `/guide/ai-humanizer-how-it-actually-works` risks
cannibalisation rather than helping. Instead `/rewrite` itself (the actual
free, unlimited, on-device tool the search intent wants) was retitled to
target this phrase directly ("Free On-Device AI Text Rewriter").

The plan's original "8-10 new pages" scope for this cluster is not fully
built; three real, non-duplicate pages targeting the highest-value terms
(by volume or by audience fit) are, plus the product page itself retargeted
for the highest-volume transactional term.

## Priority order (from prep)

1. Seed pSEO pages targeting the verified cluster (`/for/*`, `/vs/*`, `/guide/*`, `/in/*`, shipped in earlier stages).
2. The two `/vs/` comparison pages, the highest-intent and lowest-competition per SERP check.
3. Language-specific landing pages as each baseline ships.

## Content engine (Stage 5) mapping

Every blog post commissioned in this stage maps its primary keyword to one of
the five verified terms above, or to a long-tail/semantic variation of one of
them (per-language accuracy, appeal evidence, per-tool comparisons, and the
Article 50 news angle). No post targets a disqualified term as primary.
Supporting and long-tail keyword sets are semantic expansions of the verified
cluster. They are not separately volume-verified, consistent with the
"6–12 supporting + 2–4 long-tail" allowance for semantic variation rather
than additional measured search volume.

## Addendum 2026-10-06: OpenAI EU text watermark

Google Ads Keyword Planner (US), avg monthly searches, queried 2026-10-06:
chatgpt watermark 2,900 (Aug 2026 spike 3,600; low competition); does chatgpt
watermark text 260 (Aug 1,600); remove chatgpt watermark 1,600; ai watermark
remover 14,800 (competitor-dominated, not targeted); chatgpt invisible
watermark 170; eu ai act article 50 170 (Aug 720, competition index 8);
eu ai act watermark 30; openai watermark 110. "textgrain" returned no data
(brand-new term, own it by being first to explain it).

Targets and pages (this brand takes the forensic/compliance angle):
- chatgpt watermark, openai text watermark, textgrain: `/blog/openai-chatgpt-text-watermark-eu-textgrain`, `/guide/chatgpt-watermark`
- chatgpt vs claude watermark: `/guide/chatgpt-vs-claude-watermark`
- eu ai act article 50 / watermark: refreshed `/guide/eu-ai-act-article-50`
- editing and watermark robustness: refreshed `/guide/does-editing-remove-a-watermark`
"remove chatgpt watermark" is not a page target; the honest framing is in the
editing guide. Spike-driven volumes decay (chatgpt watermark fell 9,900 to 390
within nine months of its last peak), so refresh dates and numbers when
OpenAI ships detector access.

## 2026-12-11: Search Console sweep (90 days to 2026-12-10)

Volumes are Google Ads Keyword Planner, US, queried 2026-12-11 (12-month average; the last month in brackets). Search Console: 0 to 3 clicks per page so far, most pages at position 40 to 90. The site is young; the levers this pass were titles, snippets and internal links, not new pages.

| Keyword | Vol (mo) | Page that owns it | Note |
|---|---|---|---|
| is gptzero accurate | 2,400 (5,400) | `/blog/gptzero-review-false-positives` | 28 impressions at position 71. Retitled "Is GPTZero Accurate?" and a matching H2. The earlier primary keyword, `gptzero false positive`, is only 40/mo. |
| chatgpt watermark | 2,400 (5,400) | `/guide/chatgpt-watermark` | Position 6 and 103 impressions, no clicks: title was 68 characters and cut. Retitled. |
| ai watermark detector | 880 (1,900) | `/blog/what-is-an-ai-watermark-detector` | Retitled to lead with the phrase. Queries sit at 70 to 90. |
| does chatgpt have a watermark | 880 (1,900) | `/guide/chatgpt-watermark` (in the snippet) | Spike driven by the August 2026 EU announcement. |
| textgrain | 140 (590) | `/guide/textgrain` | Position 14. No data before October 2026. |
| rewrite text to avoid ai detection | 90 | `/blog/can-a-rewrite-reduce-ai-detection` | 22 impressions at position 45 for the "how to" form. |
| turnitin ai false positive | 20 | `/blog/turnitin-ai-false-positive-how-to-check` | Position 10.4, 246 impressions, 1 click. Retitled to start with the phrase. Volume is small; the impressions come from long-tail forms. |
| multilingual ai detector | 70 | `/blog/per-language-ai-detection-accuracy` | Position 47. |

Corrections to the plan above:
- The 2026-08-11 table's `turnitin ai false positive` 140/mo is stale: it now measures 20/mo (the other figures in that table were not re-queried). The watermark terms above are where the volume is.
- `/blog/ai-detector-comparison-2026` uses `ai detector api` as its primary keyword, which is the wrong job (it is a detector comparison). The API intent belongs to `/blog/how-to-use-the-watermarkremoverpro-api` and `/docs/api`. Re-point the primary keyword at `ai detector comparison` when the post is next edited.
- `/blog/turnitin-ai-false-positive-how-to-check`, `/blog/turnitin-ai-detector-vs-watermarkremoverpro` and `/blog/freelance-writers-losing-contracts-ai-detector-errors` all list `turnitin ai false positive` as primary. Only the first should own it.

Internal links: every blog post and every /for, /vs, /guide and /in page now carries a "Keep reading" block from `src/content/related.ts`. The pages above that sit close to page one are listed first inside it.
