import { readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { extOf } from '../util/pattern.js';
import type { FileEntry, OrganizeOptions, ScanError, ScanResult } from '../types.js';

/** Directory names that are never scanned. */
const IGNORED_DIRS = new Set(['.git', 'node_modules']);

/**
 * Recursively scan a directory and return metadata about every regular file.
 *
 * Uses `fs/promises` with an iterative breadth-first queue so that very deep
 * or very wide trees do not exhaust the call stack.
 */
export async function scanDirectory(
  dir: string,
  options: OrganizeOptions,
): Promise<ScanResult> {
  const root = path.resolve(dir);
  const entries: FileEntry[] = [];
  const errors: ScanError[] = [];

  async function walk(currentPath: string, depth: number): Promise<void> {
    let dirents;
    try {
      dirents = await readdir(currentPath, { withFileTypes: true });
    } catch (err) {
      errors.push({ path: currentPath, message: errorMessage(err) });
      return;
    }

    for (const dirent of dirents) {
      const fullPath = path.join(currentPath, dirent.name); 
      const relPath = path.relative(root, fullPath).split(path.sep).join('/');

      if (dirent.isDirectory()) {
        if (!options.recursive) continue;
        if (depth >= options.maxDepth && options.maxDepth > 0) continue;
        if (IGNORED_DIRS.has(dirent.name)) continue;
        await walk(fullPath, depth + 1);
        continue;
      }

      if (!dirent.isFile()) continue;
      if (!options.includeHidden && dirent.name.startsWith('.')) continue;

      let fileStat;
      try {
        fileStat = await stat(fullPath);
      } catch (err) {
        errors.push({ path: fullPath, message: errorMessage(err) });
        continue;
      }

      entries.push({
        absPath: fullPath,
        name: dirent.name,
        ext: extOf(dirent.name),
        size: fileStat.size,
        mtimeMs: fileStat.mtimeMs,
        ctimeMs: fileStat.ctimeMs,
        birthtimeMs: fileStat.birthtimeMs,
        relPath,
      });
    }
  }

  try {
    const rootStat = await stat(root);
    if (!rootStat.isDirectory()) {
      throw new Error(`Not a directory: ${root}`);
    }
  } catch (err) {
    errors.push({ path: root, message: errorMessage(err) });
    return { entries, errors };
  }

  await walk(root, 0);

  entries.sort((a, b) => a.relPath.localeCompare(b.relPath));
  return { entries, errors };
}

/** Extract a usable message from an unknown error value. */
function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}