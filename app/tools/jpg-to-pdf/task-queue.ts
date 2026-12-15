// app/tools/jpg-to-pdf/task-queue.ts

// ── Bounded concurrency ────────────────────────────────────────────────────
// Runs `worker` over `items` with at most `limit` in flight. Results keep the
// input order. Used so 20 photos never hash/decode all at once on a phone.
export async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length)
  let cursor = 0
  const runners = Array.from({ length: Math.min(Math.max(1, limit), items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++
      results[index] = await worker(items[index], index)
    }
  })
  await Promise.all(runners)
  return results
}

// ── Yield to the event loop ────────────────────────────────────────────────
// setTimeout (not requestAnimationFrame) so conversion keeps going when the
// tab is backgrounded — rAF is paused there, which would stall a long merge.
export const yieldToMain = () => new Promise<void>((resolve) => setTimeout(resolve, 0))
