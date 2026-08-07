/**
 * Shared type definitions for file-organizer-cli.
 *
 * @packageDocumentation
 */

/** Operation mode: move files (default) or leave the originals in place. */
export type OperationMode = 'move' | 'copy';

/** Strategy applied when a target file already exists. */
export type ConflictStrategy = 'keep' | 'rename' | 'overwrite';

/** Available categorization dimensions. */
export type CategorizationFlag = 'type' | 'date' | 'size';

/** Date bucketing granularity used when categorizing by date. */
export type DateFormat = 'YYYY-MM' | 'YYYY-MM-DD' | 'YYYY';

/** Size tier labels produced by the {@link categorizeBySize} helper. */
export type SizeTier = 'small' | 'medium' | 'large' | 'huge';

/** Size thresholds override that can be supplied through the config. */
export interface SizeThresholds {
  /** Files smaller than this amount are considered "small" (bytes). */
  smallMaxBytes: number;
  /** Files smaller than this amount are considered "medium" (bytes). */
  mediumMaxBytes: number;
  /** Files smaller than this amount are considered "large" (bytes). */
  largeMaxBytes: number;
}

/** A file discovered by the {@link Scanner}. */
export interface FileEntry {
  /** Absolute path of the file on disk. */
  absPath: string;
  /** File name including its extension. */
  name: string;
  /** Lower-cased extension without the leading dot ('' when none). */
  ext: string;
  /** Size in bytes. */
  size: number;
  /** Last modification time in epoch milliseconds. */
  mtimeMs: number;
  /** Change time in epoch milliseconds. */
  ctimeMs: number;
  /** File birth time in epoch milliseconds (0 when unsupported). */
  birthtimeMs: number;
  /** Path relative to the scan root, using POSIX separators. */
  relPath: string;
}

/** A directory that could not be read, collected while scanning. */
export interface ScanError {
  /** Absolute path of the failing directory. */
  path: string;
  /** The underlying error message. */
  message: string;
}

/** Result of scanning a directory. */
export interface ScanResult {
  entries: FileEntry[];
  errors: ScanError[];
}

/**
 * Fully resolved runtime options after merging defaults, CLI flags
 * and an optional JSON config file.
 */
export interface OrganizeOptions {
  /** Directory to organize. */
  dir: string;
  /** Root directory where categorized folders are created. */
  outputDir: string;
  /** How files are processed. */
  mode: OperationMode;
  /** Behavior when the destination already exists. */
  conflict: ConflictStrategy;
  /** Recursively scan sub-directories. */
  recursive: boolean;
  /** Maximum recursion depth (recursive only). 0 = unlimited. */
  maxDepth: number;
  /** Include hidden (dot) files. */
  includeHidden: boolean;
  /** Glob patterns that are checked against relative paths. */
  exclude: string[];
  /** Categorize by file type. */
  byType: boolean;
  /** Categorize by modification date. */
  byDate: boolean;
  /** Categorize by file size. */
  bySize: boolean;
  /** Date granularity used when {@link OrganizeOptions.byDate} is true. */
  dateFormat: DateFormat;
  /** Size thresholds to split files into tiers. */
  sizeThresholds: SizeThresholds;
  /** Custom extension → category mapping. */
  extensionMap: Record<string, string>;
  /** Print each operation while processing. */
  verbose: boolean;
  /** Simulate the operation without touching the filesystem. */
  dryRun: boolean;
  /** Emit a JSON report to this path (instead of/parallel to stdout). */
  report: string | null;
  /** Number of concurrent file operations. */
  concurrency: number;
}

/** Every action that can be applied to a single file. */
export type ActionResult =
  | 'moved'
  | 'copied'
  | 'skipped-hidden'
  | 'conflict'
  | 'error'
  | 'skipped';

/** Outcome of one file while organizing. */
export interface FileOperation {
  /** File name. */
  name: string;
  /** Relative source path. */
  src: string;
  /** Relative destination path (when applicable). */
  dst: string;
  /** Category folder this file was assigned to. */
  category: string;
  /** What happened to this file. */
  action: ActionResult;
  /** Error message when {@link FileOperation.action} is 'error'. */
  message?: string;
  /** Size in bytes of the handled file. */
  size: number;
}

/** Aggregated numbers per category, used to render the summary table. */
export interface CategorySummary {
  category: string;
  files: number;
  size: number;
  /** Number of files that where actually processed (moved/copied). */
  processed: number;
}

/** Final report returned by the organizer. */
export interface OrganizeResult {
  /** The directory that was scanned. */
  dir: string;
  /** Total number of files that were scanned. */
  scanned: number;
  /** Files that were skipped because they are hidden. */
  hiddenSkipped: number;
  /** Per-file outcomes. */
  operations: FileOperation[];
  /** Operation counts keyed by action. */
  actions: Record<ActionResult, number>;
  /** Category summaries used by the colored table. */
  summary: CategorySummary[];
  /** Directory scan errors. */
  scanErrors: ScanError[];
}

/** Default size thresholds (bytes). */
export const DEFAULT_SIZE_THRESHOLDS: SizeThresholds = {
  smallMaxBytes: 1024 * 1024, // < 1 MB
  mediumMaxBytes: 100 * 1024 * 1024, // < 100 MB
  largeMaxBytes: 1024 * 1024 * 1024, // < 1 GB
};