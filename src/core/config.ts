import { readFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { DEFAULT_SIZE_THRESHOLDS } from '../types.js';
import type {
  ConflictStrategy,
  DateFormat,
  OperationMode,
  OrganizeOptions,
  SizeThresholds,
} from '../types.js';

/**
 * Default extension → category mapping.
 *
 * Extensions are matched case-insensitively. Entries that are not listed
 * fall into the {@link OTHER_CATEGORY} bucket.
 */
const DEFAULT_EXTENSION_MAP: Record<string, string> = {
  // Documents
  pdf: 'Documents',
  doc: 'Documents',
  docx: 'Documents',
  odt: 'Documents',
  txt: 'Documents',
  rtf: 'Documents',
  md: 'Documents',
  // Spreadsheets
  xls: 'Spreadsheets',
  xlsx: 'Spreadsheets',
  ods: 'Spreadsheets',
  csv: 'Spreadsheets',
  // Presentations
  ppt: 'Presentations',
  pptx: 'Presentations',
  odp: 'Presentations',
  key: 'Presentations',
  // Images
  jpg: 'Images',
  jpeg: 'Images',
  png: 'Images',
  gif: 'Images',
  bmp: 'Images',
  webp: 'Images',
  tiff: 'Images',
  tif: 'Images',
  svg: 'Images',
  ico: 'Images',
  heic: 'Images',
  raw: 'Images',
  psd: 'Images',
  ai: 'Images',
  // Video
  mp4: 'Videos',
  mkv: 'Videos',
  avi: 'Videos',
  mov: 'Videos',
  wmv: 'Videos',
  flv: 'Videos',
  webm: 'Videos',
  m4v: 'Videos',
  mpg: 'Videos',
  mpeg: 'Videos',
  // Audio
  mp3: 'Audio',
  wav: 'Audio',
  flac: 'Audio',
  ogg: 'Audio',
  m4a: 'Audio',
  aac: 'Audio',
  wma: 'Audio',
  opus: 'Audio',
  mid: 'Audio',
  midi: 'Audio',
  // Archives
  zip: 'Archives',
  rar: 'Archives',
  '7z': 'Archives',
  tar: 'Archives',
  gz: 'Archives',
  bz2: 'Archives',
  xz: 'Archives',
  zst: 'Archives',
  iso: 'Archives',
  // Code & source
  js: 'Code',
  ts: 'Code',
  jsx: 'Code',
  tsx: 'Code',
  py: 'Code',
  rb: 'Code',
  php: 'Code',
  java: 'Code',
  c: 'Code',
  cpp: 'Code',
  h: 'Code',
  hpp: 'Code',
  cs: 'Code',
  go: 'Code',
  rs: 'Code',
  swift: 'Code',
  kt: 'Code',
  html: 'Code',
  htm: 'Code',
  css: 'Code',
  scss: 'Code',
  less: 'Code',
  sh: 'Code',
  bash: 'Code',
  zsh: 'Code',
  json: 'Code',
  yml: 'Code',
  yaml: 'Code',
  toml: 'Code',
  xml: 'Code',
  sql: 'Code',
  // Data
  db: 'Databases',
  sqlite: 'Databases',
  sqlite3: 'Databases',
  // Fonts
  ttf: 'Fonts',
  otf: 'Fonts',
  woff: 'Fonts',
  woff2: 'Fonts',
  eot: 'Fonts',
  // Others
  exe: 'Executables',
  msi: 'Executables',
  deb: 'Executables',
  rpm: 'Executables',
  apk: 'Executables',
  appimage: 'Executables',
  bin: 'Executables',
};

/** Fallback category for unclassified extensions. */
export const OTHER_CATEGORY = 'Other';

/** Merged default options before any user input. */
export const DEFAULT_OPTIONS: OrganizeOptions = {
  dir: process.cwd(),
  outputDir: '',
  mode: 'move',
  conflict: 'rename',
  recursive: false,
  maxDepth: 0,
  includeHidden: false,
  exclude: [],
  byType: false,
  byDate: false,
  bySize: false,
  dateFormat: 'YYYY-MM',
  sizeThresholds: { ...DEFAULT_SIZE_THRESHOLDS },
  extensionMap: { ...DEFAULT_EXTENSION_MAP },
  verbose: false,
  dryRun: false,
  report: null,
  concurrency: 4,
};

/** Shape of the JSON config file accepted via `--config`. */
export interface ConfigFile {
  mode?: OperationMode;
  conflict?: ConflictStrategy;
  recursive?: boolean;
  maxDepth?: number;
  includeHidden?: boolean;
  exclude?: string[];
  byType?: boolean;
  byDate?: boolean;
  bySize?: boolean;
  dateFormat?: DateFormat;
  sizeThresholds?: Partial<SizeThresholds>;
  extensionMap?: Record<string, string>;
  outputDir?: string;
  concurrency?: number;
}

/** Prompt the user to confirm when running in move mode without --dry-run. */
export interface ConfirmPrompt {
  (question: string): Promise<boolean>;
}

/** Real stdin confirmation. */
export async function stdinConfirm(question: string): Promise<boolean> {
  const readline = (await import('node:readline/promises')).createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  try {
    const answer = await readline.question(`${question} (y/[N]) `);
    return answer.trim().toLowerCase() === 'y';
  } finally {
    readline.close();
  }
}

/** Load and parse a JSON config file, expanding `~` to the home dir. */
export async function loadConfigFile(filePath: string): Promise<ConfigFile> {
  const resolved =
    filePath === '~' ? path.join(os.homedir(), '.config', 'file-organizer.json') : filePath;
  const content = await readFile(resolved, 'utf8');
  return JSON.parse(content) as ConfigFile;
}

/**
 * Validate a raw CLI options object and return a fully merged
 * {@link OrganizeOptions}.
 *
 * @throws {Error} when values are out of range.
 */
export function resolveOptions(
  cli: Partial<OrganizeOptions> & { outputDir?: string },
  config: ConfigFile = {},
): OrganizeOptions {
  const merged: OrganizeOptions = {
    ...DEFAULT_OPTIONS,
    mode: config.mode ?? 'move',
    conflict: config.conflict ?? 'rename',
    recursive: config.recursive ?? false,
    maxDepth: config.maxDepth ?? 0,
    includeHidden: config.includeHidden ?? false,
    exclude: config.exclude ?? [],
    byType: config.byType ?? false,
    byDate: config.byDate ?? false,
    bySize: config.bySize ?? false,
    dateFormat: config.dateFormat ?? 'YYYY-MM',
    outputDir: config.outputDir ?? '',
    concurrency: config.concurrency ?? 8,
    extensionMap: { ...DEFAULT_EXTENSION_MAP, ...(config.extensionMap ?? {}) },
    sizeThresholds: {
      ...DEFAULT_SIZE_THRESHOLDS,
      ...(config.sizeThresholds ?? {}),
    },
  };

  // CLI flags win over the config file.
  if (cli.mode) merged.mode = cli.mode;
  if (cli.conflict) merged.conflict = cli.conflict;
  if (cli.recursive !== undefined) merged.recursive = cli.recursive;
  if (cli.maxDepth !== undefined) merged.maxDepth = cli.maxDepth;
  if (cli.includeHidden !== undefined) merged.includeHidden = cli.includeHidden;
  if (cli.exclude) merged.exclude = cli.exclude;
  if (cli.byType !== undefined) merged.byType = cli.byType;
  if (cli.byDate !== undefined) merged.byDate = cli.byDate;
  if (cli.bySize !== undefined) merged.bySize = cli.bySize;
  if (cli.dateFormat) merged.dateFormat = cli.dateFormat;
  if (cli.outputDir) merged.outputDir = cli.outputDir;
  if (cli.verbose !== undefined) merged.verbose = cli.verbose;
  if (cli.dryRun !== undefined) merged.dryRun = cli.dryRun;
  if (cli.report !== undefined) merged.report = cli.report;
  if (cli.concurrency !== undefined) merged.concurrency = cli.concurrency;
  if (cli.sizeThresholds) {
    merged.sizeThresholds = { ...merged.sizeThresholds, ...cli.sizeThresholds };
  }
  if (cli.extensionMap) {
    merged.extensionMap = { ...merged.extensionMap, ...cli.extensionMap };
  }

  merged.dir = path.resolve(cli.dir ?? DEFAULT_OPTIONS.dir);
  if (!merged.outputDir) merged.outputDir = merged.dir;
  else merged.outputDir = path.resolve(merged.outputDir);

  // If no explicit dimension is requested, default to type.
  if (!merged.byType && !merged.byDate && !merged.bySize) {
    merged.byType = true;
  }

  const { smallMaxBytes, mediumMaxBytes, largeMaxBytes } = merged.sizeThresholds;
  if (
    !(smallMaxBytes > 0) ||
    !(mediumMaxBytes > smallMaxBytes) ||
    !(largeMaxBytes > mediumMaxBytes)
  ) {
    throw new Error(
      'sizeThresholds must satisfy 0 < smallMaxBytes < mediumMaxBytes < largeMaxBytes',
    );
  }
  if (merged.concurrency < 1) {
    throw new Error('concurrency must be at least 1');
  }
  if (merged.maxDepth < 0) {
    throw new Error('maxDepth must be a non-negative integer');
  }

  return merged;
}

/** Resolve the category folder name for a given extension. */
export function categoryForExt(
  ext: string,
  extensionMap: Record<string, string>,
): string {
  const normalized = ext.toLowerCase();
  if (normalized === '') return OTHER_CATEGORY;
  return extensionMap[normalized] ?? OTHER_CATEGORY;
}