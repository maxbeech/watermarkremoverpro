'use client'

import { useState } from 'react'
import type { ApiKeyRecord } from '@/lib/api-keys'
import { buttonClass } from '@/components/brand/ui'
import { track } from '@/lib/openhelm-analytics'
import { captureClientError } from '@/lib/client-errors'

/**
 * API key management.
 *
 * The full key is shown exactly once, at creation, and the UI says so before
 * the user clicks away. Only its SHA-256 is stored, so "show it again later" is
 * not a feature we are withholding. It is genuinely unrecoverable.
 */
export function ApiKeyManager({ initialKeys, pro }: { initialKeys: ApiKeyRecord[]; pro: boolean }) {
  const [keys, setKeys] = useState(initialKeys)
  const [issued, setIssued] = useState<string | null>(null)
  const [label, setLabel] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const create = async () => {
    setBusy(true)
    setError(null)
    let res: Response
    try {
      res = await fetch('/api/v1/keys', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ label: label || 'Untitled key' }),
      })
    } catch (err) {
      // A thrown request would otherwise leave the button busy with no message.
      captureClientError(err, 'api_key_create')
      track('api_key_create_failed', { reason: 'exception' })
      setError('The key could not be created. Check your connection and try again.')
      setBusy(false)
      return
    }
    const body = await res.json().catch(() => null)
    if (!res.ok) {
      setError(body?.message ?? `Could not create a key (${res.status}).`)
      track('api_key_create_failed', { status: res.status })
      setBusy(false)
      return
    }
    track('api_key_created')
    setIssued(body.secret)
    setKeys((prev) => [body.key, ...prev])
    setLabel('')
    setBusy(false)
  }

  const revoke = async (id: string) => {
    let res: Response
    try {
      res = await fetch(`/api/v1/keys?id=${encodeURIComponent(id)}`, { method: 'DELETE' })
    } catch (err) {
      captureClientError(err, 'api_key_revoke')
      track('api_key_revoke_failed', { reason: 'exception' })
      setError('That key could not be revoked. Check your connection and try again.')
      return
    }
    if (res.ok) {
      track('api_key_revoked')
      setKeys((prev) => prev.map((k) => (k.id === id ? { ...k, revokedAt: new Date().toISOString() } : k)))
    } else {
      const body = await res.json().catch(() => null)
      setError(body?.message ?? 'Could not revoke that key.')
      track('api_key_revoke_failed', { status: res.status })
    }
  }

  return (
    <div className="rounded-[var(--radius-panel)] border border-ink-200 bg-white shadow-[var(--shadow-panel)]">
      <header className="border-b border-ink-100 px-5 py-4">
        <h2 className="t-heading text-ink-900">API keys</h2>
        <p className="mt-1 text-sm text-ink-500">
          For the JSON API and the hosted MCP mode. {pro ? '' : 'Keys work on any plan; the API is metered and the free allowance applies.'}
        </p>
      </header>

      <div className="px-5 py-4">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="What is this key for?"
            className="min-w-48 flex-1 rounded-[var(--radius-control)] border border-ink-200 px-3 py-2 text-sm transition-colors hover:border-ink-300"
          />
          <button
            type="button"
            onClick={create}
            disabled={busy}
            className={buttonClass('primary')}
          >
            {busy ? 'Creating…' : 'Create a key'}
          </button>
        </div>

        {error && <p className="mt-3 text-sm text-signal-700">{error}</p>}

        {issued && (
          <div className="mt-4 rounded-[var(--radius-control)] border border-signal-300 bg-signal-50 p-3">
            <p className="text-sm font-semibold text-signal-800">
              Copy this now. It is not stored and cannot be shown again.
            </p>
            <p className="figure mt-2 break-all rounded-[var(--radius-control)] bg-white px-3 py-2 text-sm text-ink-900">
              {issued}
            </p>
          </div>
        )}

        {keys.length > 0 && (
          <ul className="mt-4 divide-y divide-ink-100 border-t border-ink-100">
            {keys.map((key) => (
              <li key={key.id} className="flex flex-wrap items-baseline justify-between gap-3 py-3 text-sm">
                <span>
                  <span className="text-ink-800">{key.label}</span>{' '}
                  <span className="figure text-ink-400">{key.keyPrefix}…</span>
                </span>
                {key.revokedAt ? (
                  <span className="text-xs text-ink-400">revoked</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => revoke(key.id)}
                    className="text-xs text-ink-500 underline underline-offset-2 hover:text-signal-700"
                  >
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
