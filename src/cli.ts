#!/usr/bin/env node

import { Command } from 'commander';
import { loadConfigFile, resolveOptions, stdinConfirm } from './core/config.js';
import { runOrganize } from './commands/organize.js';
import { renderSummaryTable } from './util/table.js';
import {
  error as logError,
  icons,
  info,
  setLogLevel,
  success,
  warn,
} from './util/logger.js';
import type { FileOperation, OrganizeResult } from './types.js';

const program = new Command();

program
  .name('file-organizer')
  .description(
    'Analyze a directory by file type, date and size, then move or copy files ' +
      'into automatically categorized folders with a colored summary table.',
  )
  .version('1.0.0', '-v, --version', 'output the current version')
  .argument('<directory>', 'directory to analyze and organize')
  .option('-m, --mode <mode>', 'operation mode: move or copy', 'move')
  .option(
    '-c, --conflict <strategy>',
    'conflict handling: keep, rename or overwrite',
    'rename',
  )
  .option('-o, --output <dir>', 'root folder where categorized folders are created')
  .option('-t, --by-type', 'categorize by file type (default)')
  .option('-d, --by-date', 'categorize by modification date')
  .option('-s, --by-size', 'categorize by size tier')
  .option(
    '--date-format <format>',
    'date bucket format: YYYY-MM, YYYY-MM-DD or YYYY',
    'YYYY-MM',
  )
  .option('-r, --recursive', 'recurse into sub-directories')
  .option('--max-depth <n>', 'maximum recursion depth (with --recursive)', parsePositiveInt)
  .option('--include-hidden', 'process dot-files as well')
  .option('--exclude <pattern>', 'glob pattern(s) to skip, may be repeated', collect, [])
  .option('--config <path>', 'path to a JSON configuration file')
  .option('--concurrency <n>', 'number of parallel file operations', parsePositiveInt)
  .option('--dry-run', 'preview the plan without touching the filesystem')
  .option('--verbose', 'print every file operation')
  .option('--json <path>', 'write a JSON report of the run to this path')
  .showHelpAfterError()
  .action(runAction);

program.parseAsync(process.argv).catch((err: unknown) => {
  logError(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});

async function runAction(directory: string, opts: Record<string, any>): Promise<void> {
  try {
    const cli: Record<string, unknown> = { dir: directory };
    if (opts.mode) cli.mode = opts.mode;
    if (opts.conflict) cli.conflict = opts.conflict;
    if (opts.output) cli.outputDir = opts.output;
    if (opts.byType) cli.byType = true;
    if (opts.byDate) cli.byDate = true;
    if (opts.bySize) cli.bySize = true;
    if (opts.dateFormat) cli.dateFormat = opts.dateFormat;
    if (opts.recursive) cli.recursive = true;
    if (opts.maxDepth !== undefined) cli.maxDepth = opts.maxDepth;
    if (opts.includeHidden) cli.includeHidden = true;
    if (opts.exclude) cli.exclude = opts.exclude;
    if (opts.concurrency !== undefined) cli.concurrency = opts.concurrency;
    if (opts.dryRun) cli.dryRun = true;
    if (opts.verbose) cli.verbose = true;
    if (opts.json) cli.report = opts.json;

    if (cli.verbose) setLogLevel('verbose');
    if (cli.dryRun) warn('DRY RUN — no files will be modified.');

    const fileConfig = opts.config ? await loadConfigFile(opts.config) : {};
    const options = resolveOptions(cli, fileConfig);

    if (!options.dryRun && options.mode === 'move' && isInteractive()) {
      const ok = await stdinConfirm(
        `Ready to MOVE files from "${options.dir}" into categorized folders. Continue?`,
      );
      if (!ok) {
        info('Aborted.');
        return;
      }
    }

    const result: OrganizeResult = await runOrganize(options);

    if (result.operations.length === 0) {
      warn('No files found to organize.');
      return;
    }

    if (options.verbose) {
      for (const op of result.operations) {
        printOperation(op);
      }
    }

    if (result.actions.error > 0) {
      warn(`${result.actions.error} error(s) occurred:`);
      for (const op of result.operations) {
        if (op.action === 'error') {
          warn(`${op.name} — ${op.message ?? 'unknown error'}`);
        }
      }
    }

    info(`\n${renderSummaryTable(result)}`);
    success(summaryLine(result));
  } catch (err) {
    logError(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  }
}

/** Convert repeated `--exclude` values into an array. */
function collect(value: string, previous: string[]): string[] {
  return previous.concat([value]);
}

/** Print a single file operation line when `--verbose` is used. */
function printOperation(op: FileOperation): void {
  const icon =
    op.action === 'moved'
      ? icons.move
      : op.action === 'copied'
      ? icons.copy
      : op.action === 'conflict'
      ? icons.skip
      : op.action === 'error'
      ? icons.error
      : icons.skip;
  const detail =
    op.action === 'conflict' || op.action === 'error'
      ? op.message ?? ''
      : `→ ${op.dst}`;
  info(`  ${icon} ${op.name} ${detail}`);
}

/** Parse a positive integer CLI value. */
function parsePositiveInt(value: string): number {
  const n = Number.parseInt(value, 10);
  if (!Number.isInteger(n) || n <= 0) {
    throw new Error(`Invalid integer: "${value}"`);
  }
  return n;
}

/** Human readable success line for the CLI footer. */
function summaryLine(result: OrganizeResult): string {
  const done = result.actions.moved + result.actions.copied;
  return `${done} file(s) processed — ${result.scanned} scanned.`;
}

/** `true` when stdin and stdout are both TTYs (interactive shell). */
function isInteractive(): boolean {
  return process.stdin.isTTY === true && process.stdout.isTTY === true;
}

export { program };