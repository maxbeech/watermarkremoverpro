import Link from 'next/link'
import { Section, SectionHead, Wrap } from '@/components/brand/ui'
import { BLOG_POSTS } from '@/content/blog'
import { LONG_TAIL_PAGES } from '@/content/pages'
import {
  GRAPHS,
  KIND_HUB,
  KIND_LABEL,
  pageKey,
  parseKey,
  relatedKeys,
  type RelatedKind,
} from '@/content/related'
import { BRAND_ID } from '@/lib/site'

/** `<kind>:<slug>` to the page's own title and URL, for this build's brand. */
function pageIndex(): Map<string, { title: string; href: string; kind: RelatedKind }> {
  const index = new Map<string, { title: string; href: string; kind: RelatedKind }>()
  for (const p of BLOG_POSTS) {
    index.set(pageKey('blog', p.slug), { title: p.title, href: `/blog/${p.slug}`, kind: 'blog' })
  }
  for (const p of LONG_TAIL_PAGES) {
    index.set(pageKey(p.group, p.slug), {
      title: p.title,
      href: `/${p.group}/${p.slug}`,
      kind: p.group,
    })
  }
  return index
}

const KIND_ORDER: RelatedKind[] = ['guide', 'blog', 'vs', 'for', 'in']

/**
 * "Keep reading": the pages that share a topic with this one, grouped by kind,
 * with a link back to each kind's index. Every content page renders it, so no
 * page is more than one click from its neighbours.
 */
export function RelatedReading({ kind, slug }: { kind: RelatedKind; slug: string }) {
  const index = pageIndex()
  const keys = relatedKeys(GRAPHS[BRAND_ID], pageKey(kind, slug), (k) => index.has(k))
  if (keys.length === 0) return null

  const groups = KIND_ORDER.map((k) => ({
    kind: k,
    items: keys.filter((key) => parseKey(key).kind === k).map((key) => index.get(key)!),
  })).filter((g) => g.items.length > 0)

  return (
    <Section tight>
      <Wrap wide>
        <SectionHead eyebrow="Keep reading" title="Related on this site" />
        <div className="mt-8 grid gap-8 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.kind}>
              <p className="t-eyebrow text-ink-400">{KIND_LABEL[g.kind]}</p>
              <ul className="mt-3 space-y-2">
                {g.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-seal-700 underline decoration-seal-200 underline-offset-2 hover:decoration-seal-500"
                    >
                      {item.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={KIND_HUB[g.kind].href}
                className="mt-3 inline-block text-xs font-medium text-ink-500 hover:text-seal-700"
              >
                {KIND_HUB[g.kind].label} &rarr;
              </Link>
            </div>
          ))}
        </div>
      </Wrap>
    </Section>
  )
}
