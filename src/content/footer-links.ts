import type { BrandId } from '@/lib/site'

/**
 * The popular-pages row in the site footer, per brand.
 *
 * This row was one hard-coded list of WatermarkRemoverPro URLs rendered on both
 * brands, so on neverprompted.com six of the nine links went to pages that only
 * exist on the other site. It is data per brand now, and a test asserts every
 * href resolves to a real page for the brand that shows it.
 */
export interface FooterLinkItem {
  href: string
  label: string
}

export const POPULAR_LINKS: Record<BrandId, FooterLinkItem[]> = {
  watermarkremoverpro: [
    { href: '/guide/chatgpt-watermark', label: 'Does ChatGPT have a watermark?' },
    { href: '/guide/textgrain', label: 'textGrain explained' },
    { href: '/guide/remove-chatgpt-watermark', label: 'Remove the ChatGPT watermark' },
    { href: '/guide/eu-ai-act-article-50', label: 'EU AI Act Article 50' },
    { href: '/blog/gptzero-review-false-positives', label: 'Is GPTZero accurate?' },
    { href: '/blog/turnitin-ai-false-positive-how-to-check', label: 'Turnitin false positive' },
    { href: '/blog/green-list-watermarking-explained', label: 'Green-list watermarking explained' },
    { href: '/vs/originality-ai', label: 'vs Originality.ai' },
    { href: '/blog/turnitin-ai-detector-vs-watermarkremoverpro', label: 'vs Turnitin' },
    { href: '/in/english', label: 'English' },
    { href: '/in/german', label: 'German' },
  ],
  neverprompted: [
    { href: '/guide/what-is-textgrain', label: 'What is textGrain?' },
    { href: '/guide/how-to-remove-chatgpt-watermark-from-text', label: 'Remove the ChatGPT watermark' },
    { href: '/guide/does-my-writing-sound-like-ai', label: 'Does my writing sound like AI?' },
    { href: '/guide/how-to-make-ai-text-sound-human', label: 'Make AI text sound human' },
    { href: '/guide/why-does-grammarly-flag-my-writing-as-ai', label: 'Why Grammarly flags writing as AI' },
    { href: '/blog/ai-humanizer-tools-compared-2026', label: 'Best AI humanizers 2026' },
    { href: '/blog/does-google-penalize-ai-written-content', label: 'Does Google penalise AI content?' },
    { href: '/vs/quillbot', label: 'vs QuillBot' },
    { href: '/vs/grammarly', label: 'vs Grammarly' },
    { href: '/for/freelance-copywriters', label: 'For freelance copywriters' },
    { href: '/in/english', label: 'English' },
    { href: '/in/spanish', label: 'Spanish' },
    { href: '/in/german', label: 'German' },
  ],
}
