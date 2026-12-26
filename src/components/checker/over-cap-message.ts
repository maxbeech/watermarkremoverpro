/**
 * The message shown under the browser checker when the pasted document is
 * longer than the word cap. Kept as a pure function so the copy is unit-tested
 * (src/components/checker/over-cap-message.test.ts).
 *
 * WHY THERE IS NO "without an account" WORDING. The checker on /check gets no
 * plan prop, so the cap is the same for a signed-out visitor and a signed-in
 * account. Saying the limit is "for a check without an account" was untrue
 * (Funnel Steward, 2026-12-16; see the task funnel:free-check:word-cap-decision).
 *
 * WHY IT NAMES A NEXT STEP. The Run button is disabled over the cap, so the
 * message is the only thing that tells the visitor what to do next.
 *
 * Whether the browser check should carry a cap at all is a product decision
 * that is still open. This copy is true under either answer: if the cap is
 * removed, the over-cap branch that renders this message is removed with it.
 */
export function overCapMessage(overBy: number, wordCap: number): string {
  const cap = wordCap.toLocaleString()
  return (
    `This document is ${overBy.toLocaleString()} words over the ${cap}-word limit for one check. ` +
    `Trim it to ${cap} words or fewer to run the check. ` +
    'Nothing has been truncated or partially analysed, because a result measured on part of a document would not describe the document.'
  )
}
