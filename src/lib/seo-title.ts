/**
 * Search-result titles for the content pages.
 *
 * The root layout appends " · <brand>" to every string title. That is fine for a
 * short title, but a content title of 45 characters plus a 19 character brand
 * suffix is 67 and gets cut mid-word in the results page, and a title that
 * already ends in "| NeverPrompted" was getting the brand twice. This helper
 * strips any hand-written brand tail and returns an `absolute` title so the
 * suffix is only added when the whole thing still fits.
 */

/** Characters Google reliably shows before truncating a title. */
export const TITLE_BUDGET = 60

/** Descriptions above this are cut in the snippet. */
export const DESCRIPTION_BUDGET = 160

export function stripBrandTail(title: string, brand: string): string {
  const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return title.replace(new RegExp(`\\s*[|·–-]\\s*${escaped}\\s*$`, 'i'), '').trim()
}

/** The title string a page will show in search results, brand suffix included only if it fits. */
export function resolveTitle(raw: string, brand: string): string {
  const clean = stripBrandTail(raw, brand)
  const withBrand = `${clean} · ${brand}`
  return withBrand.length <= TITLE_BUDGET ? withBrand : clean
}

export function seoTitle(raw: string, brand: string): { absolute: string } {
  return { absolute: resolveTitle(raw, brand) }
}
