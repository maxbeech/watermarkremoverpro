// A stack frame line: V8 "    at fn (file:1:2)" or Gecko/WebKit "fn@url:line:col".
const FRAME_LINE = /^\s+at\s|^[^\s@]*@\S+:\d+(:\d+)?$/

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
  // Keep only frame lines: a multi-line message puts its text above the frames, so
  // anything that is not a frame (V8 "    at ...", Gecko/WebKit "fn@url:line:col") is dropped.
  if (typeof original.stack === "string") {
    const frames = original.stack.split("\n").filter((line) => FRAME_LINE.test(line))
    safe.stack = [`${name}: ${safe.message}`, ...frames].join("\n")
  }
  return safe
}
