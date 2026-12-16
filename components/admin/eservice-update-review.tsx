"use client"

import { useMemo, useState } from "react"

type Proposal = {
  id: string
  headline: string
  noticeBody: string
  sourceLabel: string
  sourceUrl: string
  relatedCatalogItems: string[]
  createdAt: string
  format: "html" | "pdf" | "other"
  previousExcerpt: string
  currentExcerpt: string
  reviewPrompt: string
  status: "pending" | "reviewed" | "dismissed"
  statusUpdatedAt?: string
}

type ProposalFilter = "pending" | "reviewed" | "dismissed" | "all"

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Johannesburg" }).format(date)
}

export function EserviceUpdateReview() {
  const [secret, setSecret] = useState("")
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [filter, setFilter] = useState<ProposalFilter>("pending")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [loaded, setLoaded] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const visibleProposals = useMemo(
    () => proposals.filter((proposal) => filter === "all" || proposal.status === filter),
    [filter, proposals],
  )

  async function loadProposals(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/admin/eservice-updates?limit=100", {
        headers: { "x-admin-upload-secret": secret },
        cache: "no-store",
      })
      const data = await response.json() as { proposals?: Proposal[]; error?: string }
      if (!response.ok) throw new Error(response.status === 401 ? "That admin secret was not accepted." : data.error || "Unable to load proposals.")
      setProposals(data.proposals ?? [])
      setLoaded(true)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load proposals.")
      setLoaded(false)
    } finally {
      setLoading(false)
    }
  }

  async function setProposalStatus(proposal: Proposal, status: "reviewed" | "dismissed") {
    setBusyId(proposal.id)
    setError("")
    try {
      const response = await fetch("/api/admin/eservice-updates", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-upload-secret": secret },
        body: JSON.stringify({ proposalId: proposal.id, status }),
      })
      const data = await response.json() as { error?: string }
      if (!response.ok) throw new Error(data.error || "Unable to update proposal status.")
      setProposals((current) => current.map((item) => item.id === proposal.id
        ? { ...item, status, statusUpdatedAt: new Date().toISOString() }
        : item))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to update proposal status.")
    } finally {
      setBusyId(null)
    }
  }

  const inputClass = "abh-input min-h-11 w-full rounded-lg border border-border bg-background px-3 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
  const buttonClass = "inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"

  return (
    <main id="main-content" className="abh-layout-container min-h-screen pb-16 pt-10 sm:pt-14">
      <div className="mx-auto max-w-4xl">
        <header className="mb-8 space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">Private review</p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">eServices source updates</h1>
          <p className="max-w-3xl text-muted-foreground">
            Daily checks look for changes on official government sources already linked from the site’s notices. A detected source change is staged here for your review; no notice or live catalog content is edited automatically.
          </p>
        </header>

        <section className="abh-card mb-6 space-y-4 p-5 sm:p-6" aria-labelledby="access-heading">
          <h2 id="access-heading" className="text-lg font-semibold text-foreground">Admin access</h2>
          <p className="text-sm text-muted-foreground">Enter the existing admin uploads secret. It stays in this tab’s memory only and is not saved in the URL or browser storage.</p>
          <form onSubmit={loadProposals} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <label htmlFor="admin-secret" className="text-sm font-medium text-foreground">Admin secret</label>
              <input id="admin-secret" type="password" autoComplete="current-password" required value={secret} onChange={(event) => setSecret(event.target.value)} className={inputClass} />
            </div>
            <button type="submit" className={buttonClass} disabled={loading || !secret}>{loading ? "Loading…" : "Load proposals"}</button>
          </form>
          {error && <p role="alert" className="text-sm font-medium text-destructive">{error}</p>}
        </section>

        {loaded && (
          <section aria-labelledby="proposal-heading" className="space-y-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 id="proposal-heading" className="text-xl font-semibold text-foreground">Review queue</h2>
                <p className="text-sm text-muted-foreground">{proposals.filter((proposal) => proposal.status === "pending").length} awaiting review</p>
              </div>
              <div className="flex flex-wrap gap-2" aria-label="Filter proposals">
                {(["pending", "reviewed", "dismissed", "all"] as const).map((value) => (
                  <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`${buttonClass} ${filter === value ? "bg-muted" : ""}`}>
                    {value === "all" ? "All" : value[0].toUpperCase() + value.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {visibleProposals.length === 0 ? (
              <div className="abh-card p-6 text-sm text-muted-foreground" role="status">
                {filter === "pending" ? "No pending changes. The first daily check records a baseline; proposals appear only when a monitored source changes." : "No proposals in this view."}
              </div>
            ) : visibleProposals.map((proposal) => (
              <article key={proposal.id} className="abh-card space-y-4 p-5 sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{proposal.status} · detected {formatDate(proposal.createdAt)}</p>
                    <h3 className="mt-1 text-lg font-semibold text-foreground">{proposal.headline}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Official source change: {proposal.sourceLabel}</p>
                  </div>
                  <a href={proposal.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand-blue underline underline-offset-4">Open official source</a>
                </div>

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-foreground">Potentially related eServices catalog entries</h4>
                  <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                    {proposal.relatedCatalogItems.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>

                <details className="rounded-lg border border-border p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-foreground">Source change details ({proposal.format.toUpperCase()})</summary>
                  <p className="mt-3 text-sm text-muted-foreground">{proposal.reviewPrompt}</p>
                  {proposal.format === "html" ? (
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Previous excerpt</p><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs text-foreground">{proposal.previousExcerpt || "No previous text excerpt."}</pre></div>
                      <div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Current excerpt</p><pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-xs text-foreground">{proposal.currentExcerpt || "No current text excerpt."}</pre></div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">Only a checksum is stored for this source type. Use the official link above to review its current content.</p>
                  )}
                </details>

                {proposal.status === "pending" ? (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={buttonClass} onClick={() => setProposalStatus(proposal, "reviewed")} disabled={busyId === proposal.id}>{busyId === proposal.id ? "Saving…" : "Mark reviewed"}</button>
                    <button type="button" className={buttonClass} onClick={() => setProposalStatus(proposal, "dismissed")} disabled={busyId === proposal.id}>Dismiss</button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">{proposal.status === "reviewed" ? "Marked reviewed" : "Dismissed"}{proposal.statusUpdatedAt ? ` · ${formatDate(proposal.statusUpdatedAt)}` : ""}</p>
                )}
              </article>
            ))}
          </section>
        )}

        <p className="mt-8 border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">
          Scope note: the service catalog currently has no official source URLs of its own, so this monitor watches only government links already present in official homepage notices. It detects page changes for human follow-up; it does not determine whether a change is material, publish notice text, modify service descriptions or requirements, or monitor prices/fees.
        </p>
      </div>
    </main>
  )
}
