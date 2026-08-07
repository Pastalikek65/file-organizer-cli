import { categoryForExt } from './config.js';
import { TIER_LABELS, tierForSize } from '../util/sizes.js';
import type {
  DateFormat,
  FileEntry,
  OrganizeOptions,
} from '../types.js';

/**
 * Categorization helpers.
 *
 * @packageDocumentation
 */

export interface CategorizedFile {
  entry: FileEntry;
  /** Relative folder path (POSIX) where this file belongs. */
  categoryPath: string;
}

const MONTHS = [
  '01', '02', '03', '04', '05', '06',
  '07', '08', '09', '10', '11', '12',
];

/** Format milliseconds since epoch into a digestible bucket name. */
export function formatDateBucket(ms: number, format: DateFormat): string {
  const d = new Date(ms);
  const yyyy = String(d.getFullYear()).padStart(4, '0');
  const mm = MONTHS[d.getMonth()];
  const dd = String(d.getDate()).padStart(2, '0');
  switch (format) {
    case 'YYYY':
      return yyyy;
    case 'YYYY-MM-DD':
      return `${yyyy}-${mm}-${dd}`;
    case 'YYYY-MM':
    default:
      return `${yyyy}-${mm}`;
  }
}

/**
 * Compute the category folder path for a file entry.
 *
 * The active dimensions are read from `options`; when no dimension flag is
 * set the caller should have already defaulted `byType` to true.
 */
export function categorizeFile(
  entry: FileEntry,
  options: OrganizeOptions,
): CategorizedFile {
  const parts: string[] = [];

  if (options.byType) {
    parts.push(categoryForExt(entry.ext, options.extensionMap));
  }

  if (options.byDate) {
    // Fall back to mtime when birthtime is not available (0 on some FS).
    const ts = entry.birthtimeMs > 0 ? entry.birthtimeMs : entry.mtimeMs > 0 ? entry.mtimeMs : entry.ctimeMs;
    parts.push(formatDateBucket(ts, options.dateFormat));
  }

  if (options.bySize) {
    parts.push(TIER_LABELS[tierForSize(entry.size, options.sizeThresholds)]);
  }

  const categoryPath = parts.length > 0 ? parts.join('/') : '';
  return { entry, categoryPath };
}

/** Build a compact label for the category of a file entry. */
export function categoryLabel(categorized: CategorizedFile): string {
  return categorized.categoryPath || 'Root';
}