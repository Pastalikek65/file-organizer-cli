import { writeFile } from 'node:fs/promises';
import { createMatcher } from '../util/pattern.js';
import { scanDirectory } from '../core/scanner.js';
import { organize } from '../core/organizer.js';
import type { OrganizeOptions, OrganizeResult } from '../types.js';

/**
 * High-level entry point used by both the CLI action and the public API.
 */
export async function runOrganize(options: OrganizeOptions): Promise<OrganizeResult> {
  const excludeMatcher =
    options.exclude.length > 0 ? createMatcher(options.exclude) : null;

  const { entries, errors } = await scanDirectory(options.dir, options);

  const filtered =
    excludeMatcher === null
      ? entries
      : entries.filter((entry) => !excludeMatcher(entry.relPath));

  const result = await organize(filtered, errors, options);

  if (options.report) {
    await writeFile(options.report, JSON.stringify(result, null, 2), 'utf8');
  }

  return result;
}

/** Pretty printed headline stats, used to enrich the summary table output. */
export function headlineOf(result: OrganizeResult): string {
  const { actions } = result;
  const moved = actions.moved;
  const copied = actions.copied;
  const done = moved + copied;
  return `Done — ${result.scanned} scanned, ${done} processed (${moved} moved, ${copied} copied)`;
}