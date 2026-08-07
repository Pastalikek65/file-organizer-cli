import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, rename, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { mapLimit } from '../util/concurrency.js';
import { categorizeFile } from './categorizer.js';
import type {
  ActionResult,
  CategorySummary,
  FileEntry,
  FileOperation,
  OrganizeOptions,
  OrganizeResult,
  ScanError,
} from '../types.js';

/** Number of attempts to find a non-conflicting name (rename strategy). */
const MAX_RENAME_ATTEMPTS = 1000;

export interface PlanEntry {
  entry: FileEntry;
  targetPath: string;
  relativeTarget: string;
  category: string;
}

/**
 * Build the plan: assign each entry to a target path under the output root.
 */
export function buildPlan(entries: FileEntry[], options: OrganizeOptions): PlanEntry[] {
  const outputRoot = path.resolve(options.outputDir);
  return entries.map((entry) => {
    const { categoryPath } = categorizeFile(entry, options);
    return {
      entry,
      targetPath: path.join(outputRoot, categoryPath, entry.name),
      relativeTarget: path.join(categoryPath, entry.name),
      category: categoryPath,
    };
  });
}

/**
 * Copy a file with a streaming pipeline.
 *
 * Streams keep memory usage bounded even for very large files.
 */
async function streamCopy(src: string, dest: string): Promise<void> {
  await pipeline(createReadStream(src), createWriteStream(dest));
}

/**
 * Move a file. A plain rename is attempted first; when source and destination
 * live on different devices (`EXDEV`) the file is streamed and then removed.
 */
async function streamMove(src: string, dest: string): Promise<void> {
  try {
    await rename(src, dest);
  } catch (err) {
    const code = err instanceof Error ? (err as NodeJS.ErrnoException).code : undefined;
    if (code !== 'EXDEV') throw err;
    await streamCopy(src, dest);
    await unlink(src);
  }
}

/** Ensure the parent directory of `dest` exists. */
async function ensureParent(dest: string): Promise<void> {
  await mkdir(path.dirname(dest), { recursive: true });
}

/** `true` when a file exists at `p`. */
export async function exists(p: string): Promise<boolean> {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

/** Find a free `name.ext`, `name (1).ext` … variant for the rename strategy. */
async function resolveRenameTarget(basePath: string): Promise<string | null> {
  const dir = path.dirname(basePath);
  const ext = path.extname(basePath);
  const stem = path.basename(basePath, ext);
  if (!(await exists(basePath))) return basePath;
  for (let i = 1; i <= MAX_RENAME_ATTEMPTS; i++) {
    const candidate = path.join(dir, `${stem} (${i})${ext}`);
    if (!(await exists(candidate))) return candidate;
  }
  return null;
}

/**
 * Run the full organize flow: plan, dry-run or execute, summarize.
 */
export async function organize(
  entries: FileEntry[],
  scanErrors: ScanError[],
  options: OrganizeOptions,
): Promise<OrganizeResult> {
  const plan = buildPlan(entries, options);
  const operations: FileOperation[] = [];
  const actions: Record<ActionResult, number> = {
    moved: 0,
    copied: 0,
    skipped: 0,
    'skipped-hidden': 0,
    conflict: 0,
    error: 0,
  };

  const job = async (item: PlanEntry): Promise<void> => {
    const { entry, targetPath, category } = item;
    const op: FileOperation = {
      name: entry.name,
      src: entry.relPath,
      dst: item.relativeTarget,
      category,
      action: 'error',
      size: entry.size,
    };

    try {
      let dest = targetPath;

      if (options.conflict === 'keep' && (await exists(targetPath))) {
        op.action = 'conflict';
        actions.conflict += 1;
        operations.push(op);
        return;
      }

      if (options.conflict === 'rename') {
        const resolved = await resolveRenameTarget(targetPath);
        if (resolved === null) {
          op.message = `could not allocate a free name for ${item.relativeTarget}`;
          actions.error += 1;
          operations.push(op);
          return;
        }
        dest = resolved;
      }

      if (!options.dryRun) {
        await ensureParent(dest);
        if (options.mode === 'move') {
          await streamMove(entry.absPath, dest);
        } else {
          await streamCopy(entry.absPath, dest);
        }
      }

      op.action = options.mode === 'move' ? 'moved' : 'copied';
      op.dst = path.relative(path.resolve(options.outputDir), dest);
      actions[op.action] += 1;
    } catch (err) {
      op.message = err instanceof Error ? err.message : String(err);
      op.action = 'error';
      actions.error += 1;
    }
    operations.push(op);
  };

  await mapLimit(plan, options.concurrency, job);

  return {
    dir: options.dir,
    scanned: entries.length,
    hiddenSkipped: actions['skipped-hidden'],
    operations,
    actions,
    summary: buildSummary(operations),
    scanErrors,
  };
}

/** Aggregate per-category totals from the executed operations. */
export function buildSummary(operations: FileOperation[]): CategorySummary[] {
  const map = new Map<string, CategorySummary>();
  for (const op of operations) {
    if (op.action === 'error' || op.action === 'conflict') continue;
    const existing = map.get(op.category);
    if (existing) {
      existing.files += 1;
      existing.size += op.size;
      existing.processed += 1;
    } else {
      map.set(op.category, {
        category: op.category,
        files: 1,
        size: op.size,
        processed: 1,
      });
    }
  }
  return [...map.values()].sort((a, b) => a.category.localeCompare(b.category));
}
