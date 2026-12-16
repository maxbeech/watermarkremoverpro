/**
 * Reduce a caught error to what Sentry may hold about a document.
 *
 * Engine and parser errors can quote the input they failed on, so their message
 * is not trusted: the reported error keeps its name, a stable `<feature>_failed`
 * message and the original stack (function names and file paths, never the
 * draft). Used by the browser capture helper and the API route, so both obey one
 * rule. Pinned by src/lib/error-redaction.test.ts.
 */
export function redactedError(err: unknown, feature: string): Error {
  const original = err instanceof Error ? err : new Error(String(err))
  const name = typeof original.name === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(original.name)
    ? original.name
    : 'Error'
  const safe = new Error(`${feature}_failed: ${name}`)
  safe.name = name
  // The first stack line repeats the original message, so it is replaced; the frames below it are kept.
  if (typeof original.stack === 'string') {
    const frames = original.stack.split('\n').slice(1).join('\n')
    safe.stack = frames ? `${name}: ${safe.message}\n${frames}` : `${name}: ${safe.message}`
  }
  return safe
}
