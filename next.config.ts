import { withSentryConfig } from '@sentry/nextjs'
import type { NextConfig } from 'next'

/**
 * Deliberately not imported from src/lib/site.ts: this file is loaded outside
 * the app's normal module resolution, before the bundler is up, so it keeps
 * its own tiny brand->domain map rather than pulling in that module's chain.
 * Brand ids and their domains must still match src/lib/site.ts's BRAND_DOMAINS.
 */
const BRAND_DOMAINS: Record<string, string> = {
  watermarkremoverpro: 'watermarkremoverpro.com',
  neverprompted: 'neverprompted.com',
}
const activeDomain = BRAND_DOMAINS[process.env.NEXT_PUBLIC_BRAND?.trim() || 'watermarkremoverpro']

/**
 * Each brand reports to its own Sentry project (it is a separate deployment with
 * its own DSN). The brand is a build-time choice, so the project is too;
 * SENTRY_PROJECT overrides it. Kept here for the same reason as the map above.
 */
const BRAND_SENTRY_PROJECTS: Record<string, string> = {
  watermarkremoverpro: 'watermarkremoverpro_web',
  neverprompted: 'neverprompted_web',
}
const sentryProject =
  process.env.SENTRY_PROJECT || BRAND_SENTRY_PROJECTS[process.env.NEXT_PUBLIC_BRAND?.trim() || 'watermarkremoverpro']

/**
 * Blog posts merged into a surviving page during the content lifecycle pass
 * (see CHANGELOG.md). Each old URL answers 301 to the page that now carries its
 * material, so the search signal moves rather than dropping to a 404. A 301 is
 * set explicitly because `permanent: true` would send Next's default 308.
 *
 * Only the WatermarkRemoverPro build has these posts, so the rules are scoped
 * to that brand and the NeverPrompted build never sees them.
 */
const isWatermarkRemoverPro = (process.env.NEXT_PUBLIC_BRAND?.trim() || 'watermarkremoverpro') === 'watermarkremoverpro'
const mergedBlogRedirects = isWatermarkRemoverPro
    ? [
        {
          source: '/blog/how-common-are-ai-detector-false-positives',
          destination: '/blog/gptzero-review-false-positives',
          statusCode: 301,
        },
        {
          source: '/blog/originality-ai-review-false-positives',
          destination: '/blog/gptzero-review-false-positives',
          statusCode: 301,
        },
        // /vs/gptzero was a template comparison page with the same subject as the
        // GPTZero review; its keyed-test material already lives in the review's
        // "How GPTZero differs from a keyed watermark test" section.
        {
          source: '/vs/gptzero',
          destination: '/blog/gptzero-review-false-positives',
          statusCode: 301,
        },
        // /vs/turnitin-ai-detector was a template comparison with the same subject
        // as the Turnitin review, which carries the comparison in full.
        {
          source: '/vs/turnitin-ai-detector',
          destination: '/blog/turnitin-ai-detector-vs-watermarkremoverpro',
          statusCode: 301,
        },
        // /in/en was a mistyped address for the English language page; Google
        // crawled it and got a 404. Language pages live at /in/<language name>.
        {
          source: '/in/en',
          destination: '/in/english',
          statusCode: 301,
        },
      ]
    : []

/**
 * WatermarkRemoverPro-only pages that Google still has from the shared repo era
 * and that the NeverPrompted build does not have. Each answers 301 to the
 * closest live NeverPrompted page instead of a 404.
 */
const isNeverPrompted = (process.env.NEXT_PUBLIC_BRAND?.trim() || 'watermarkremoverpro') === 'neverprompted'
const neverPromptedLegacyRedirects = isNeverPrompted
  ? [
      ['/blog/green-list-watermarking-explained', '/guide/what-is-textgrain'],
      ['/blog/eu-ai-act-article-50-deadline-explained', '/blog/chatgpt-hidden-watermark-europe-your-writing'],
      ['/blog/openai-chatgpt-text-watermark-eu-textgrain', '/guide/what-is-textgrain'],
      ['/blog/turnitin-ai-detector-vs-watermarkremoverpro', '/guide/turnitin-ai-humaniser-guide'],
      ['/vs/turnitin-ai-detector', '/guide/turnitin-ai-humaniser-guide'],
      ['/vs/originality-ai', '/vs'],
      ['/guide/what-is-an-ai-watermark', '/guide/what-is-textgrain'],
      ['/guide/does-chatgpt-watermark-its-text', '/guide/what-is-textgrain'],
      ['/blog/ai-paraphrasing-tool-what-good-editing-looks-like', '/blog/ai-humanizer-tools-compared-2026'],
      ['/blog/ai-to-human-text-what-to-change-first', '/blog/ai-humanizer-tools-compared-2026'],
      ['/guide/remove-chatgpt-watermark', '/guide/how-to-remove-chatgpt-watermark-from-text'],
    ].map(([source, destination]) => ({ source, destination, statusCode: 301 }))
  : []

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    // Blog post hero images only. The free check's privacy contract is
    // unaffected: this is a marketing asset host, not a document upload path.
    remotePatterns: [{ protocol: 'https', hostname: 'images.unsplash.com' }],
  },
  // The free check runs entirely in the browser. Nothing here may introduce a
  // rewrite or proxy that would send document text to the origin, and that would
  // break the product's core promise, which is tested in
  // src/lib/detector/__tests__/privacy-contract.test.ts.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]
  },
  // The apex domain is attached alongside www so it still resolves,
  // but www is canonical (matches SITE.url, which Better Auth, Stripe checkout
  // and every page's metadata read from). 308 preserves the request method, so
  // this also covers the Stripe webhook POST if it's ever hit on the apex.
  //
  // Each brand is built and deployed as its own Helm7 product, so this file
  // only ever sees one brand's domain per build (NEXT_PUBLIC_BRAND): it does
  // not need to redirect both brands' apex domains in one deployment.
  async redirects() {
    const apexRedirects = activeDomain
      ? [
          {
            source: '/:path*',
            has: [{ type: 'host' as const, value: activeDomain }],
            destination: `https://www.${activeDomain}/:path*`,
            permanent: true,
          },
        ]
      : []
    return [...apexRedirects, ...mergedBlogRedirects, ...neverPromptedLegacyRedirects]
  },
}

/**
 * Sentry wraps the build to upload source maps, so a production stack trace
 * points at real lines. The upload is skipped without SENTRY_AUTH_TOKEN, which
 * keeps `npm run build` working for anyone building without Sentry configured.
 *
 * `tunnelRoute: true` routes the browser SDK through our own domain on a path
 * picked at random per build, so an ad blocker does not silently drop reports
 * (a fixed "/monitoring" is on blocklists).
 */
export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG || 'maxed-labs',
  project: sentryProject,
  silent: !process.env.CI,
  widenClientFileUpload: true,
  tunnelRoute: true,
  sourcemaps: { deleteSourcemapsAfterUpload: true },
})
