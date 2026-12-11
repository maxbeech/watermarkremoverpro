# Links and keyword sweep, 2026-12-11 (WatermarkRemoverPro and NeverPrompted)

One repo serves both sites; the build picks the brand. Search Console properties `sc-domain:watermarkremoverpro.com` and `sc-domain:neverprompted.com`, 2026-09-12 to 2026-12-10, plus Keyword Planner (US) queried today. Both plan docs have a dated section with the volumes.

## What the data said

- **WatermarkRemoverPro**: 0 to 3 clicks per page. Best positions: `/guide/chatgpt-watermark` 6.4 (103 impressions, 0 clicks), `/vs/gptzero` 7.9, `/blog/turnitin-ai-false-positive-how-to-check` 10.4 (246 impressions, 1 click), `/guide/textgrain` 18.3. The GPTZero review has 266 impressions at position 45 for "is gptzero accurate" (2,400 a month, 5,400 in November).
- **NeverPrompted**: 62 clicks, all on the homepage for the brand name. `/guide/what-is-textgrain` 230 impressions at 9.4; `/blog/does-google-penalize-ai-written-content` 163 at 9.3 with no clicks; `does this sound like ai` is 4,400 a month (9,900 in November) and the guide that should own it was targeting the 140 a month version.

## Shipped

1. **Related reading everywhere** (`src/content/related.ts`, `src/components/related-reading.tsx`). Before: /for, /vs, /guide and /in pages linked to nothing but their index; posts linked by hand. Now every page gets three to six topic neighbours, grouped by kind, with a link to each kind's index. Pages just off page one are listed first. The test fails if a cluster names a missing page or a page has fewer than three neighbours.
2. **Titles and snippets** (`src/content/seo-overrides.ts`, `src/lib/seo-title.ts`). 60 titles retitled, 61 snippets rewritten. Nearly every title was over 60 characters with the brand suffix; NeverPrompted guides ending "| NeverPrompted" showed the brand twice. The helper now adds the brand only when it fits. Notable: GPTZero review to "Is GPTZero Accurate?", ChatGPT watermark guide to a 56 character title (it was 68, cut off at position 6), the NeverPrompted checklist guide to "Does This Sound Like AI?".
3. **Footer.** The popular-pages row was WatermarkRemoverPro's list on both sites; six of nine links 404ed on neverprompted.com. Now per brand (`src/content/footer-links.ts`).
4. **Broken link.** A NeverPrompted post linked `/guide/what-is-an-ai-watermark` (no such page). Now `/guide/what-is-textgrain`.
5. **Heading.** The GPTZero review's H2 now reads "Is GPTZero accurate? The headline numbers it publishes".

## Proposals for a person (nothing applied)

1. **Nine templated NeverPrompted blog posts** (about 970 words each, one five-section template, intros differ). None has a measurable impression yet (`word-rewriter-preserve-your-meaning` has 1). They target real terms, so deleting is not suggested. Options: (a) rewrite each with a concrete worked example so they stop reading as variants; (b) merge the three tool-name posts (`sentence-changer-when-to-rewrite-a-sentence`, `word-rewriter-preserve-your-meaning`, `ai-paraphrasing-tool-what-good-editing-looks-like`) into one "rewriting mechanics" post and 301 the other two. URLs:
   - `/blog/ai-to-human-text-what-to-change-first`
   - `/blog/sentence-changer-when-to-rewrite-a-sentence`
   - `/blog/word-rewriter-preserve-your-meaning`
   - `/blog/ai-paraphrasing-tool-what-good-editing-looks-like`
   - `/blog/why-does-my-essay-get-flagged-as-ai`
   - `/blog/turnitin-ai-humanizer-what-students-need-to-know`
   - `/blog/bypass-ai-detector-what-an-honest-tool-can-do`
   - `/blog/ai-writing-detector-results-how-to-read-them`
   - `/blog/free-ai-humanizer-privacy-checklist`
2. **Cannibalisation, WatermarkRemoverPro**: `/blog/turnitin-ai-false-positive-how-to-check`, `/blog/turnitin-ai-detector-vs-watermarkremoverpro` and `/blog/freelance-writers-losing-contracts-ai-detector-errors` all list `turnitin ai false positive` as primary keyword. Reason: only the first should own it. Change the other two when next edited (the blog tests tie the primary keyword to the title and alt text, so it needs an edit to those too). Also `/blog/ai-detector-comparison-2026` has `ai detector api` as primary, which is the wrong job.
3. **Cannibalisation, NeverPrompted**: `/guide/why-does-grammarly-flag-my-writing-as-ai` and `/vs/grammarly` answer the same question. The comparison is retitled as a product comparison; if the two still swap places in Search Console, merge the comparison's Grammarly explainer into the guide and keep `/vs/grammarly` short.
4. **Watch, not act**: the ChatGPT watermark terms are spike-driven (Aug and Oct 2026). Refresh dates and numbers when OpenAI ships detector access.

No noindex, redirect or deletion was applied.

## Not done

- No deploy check, no `next build` (typecheck, lint and the full test run only: 652 tests pass).
- No sitemap submission: URLs did not change.
- Primary keywords inside the blog data were left alone (see proposal 2).
