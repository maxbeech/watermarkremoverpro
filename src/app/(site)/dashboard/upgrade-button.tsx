'use client'

import { useState } from 'react'
import { buttonClass } from '@/components/brand/ui'
import { track } from '@/lib/openhelm-analytics'
import { EVENTS } from '@/lib/analytics-events'
import { requestProCheckout } from '@/lib/journey-actions'

export function UpgradeButton({ billingLive }: { billingLive: boolean }) {
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!billingLive) {
    return (
      <span className="text-sm text-ink-400">
        Pro is not purchasable on this deployment, because no payment processor is configured.
      </span>
    )
  }

  const start = async () => {
    setBusy(true)
    setError(null)
    track(EVENTS.upgradeClicked)
    // requestProCheckout catches a thrown request too, so the button is never
    // left busy with no message and no failure event.
    const outcome = await requestProCheckout()
    if (!outcome.ok) {
      setError(outcome.message)
      setBusy(false)
      return
    }
    window.location.href = outcome.url
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={start}
        disabled={busy}
        className={buttonClass('primary')}
      >
        {busy ? 'Starting…' : 'Upgrade to Pro'}
      </button>
      {error && <p className="mt-2 text-xs text-signal-700">{error}</p>}
    </div>
  )
}
