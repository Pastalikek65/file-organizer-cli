/**
 * Run an async mapper over an array with a bounded level of concurrency.
 *
 * Resolves in input order, but the individual jobs may complete in any
 * order. Errors from one job do not stop the other jobs.
 *
 * @param items values to process
 * @param concurrency maximum number of in-flight jobs
 * @param mapper async function applied to each item
 * @returns an array of `{ ok: true, value }` / `{ ok: false, error }`
 */
export async function mapLimit<T, R>(
  items: T[],
  concurrency: number,
  mapper: (item: T) => Promise<R>,
): Promise<Array<{ ok: true; value: R } | { ok: false; error: unknown }>> {
  const results: Array<{ ok: true; value: R } | { ok: false; error: unknown }> =
    new Array(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    for (;;) {
      const index = nextIndex++;
      if (index >= items.length) return;
      const item = items[index]!;
      try {
        const value = await mapper(item);
        results[index] = { ok: true, value };
      } catch (error) {
        results[index] = { ok: false, error };
      }
    }
  }

  const workers = Math.min(Math.max(concurrency, 1), items.length);
  await Promise.all(
    Array.from({ length: workers }, () => worker()),
  );
  return results;
}

/** Convenience guard for reading items as non-undefined. */
export function assertDefined<T>(value: T | undefined, message: string): T {
  if (value === undefined) throw new Error(message);
  return value;
}