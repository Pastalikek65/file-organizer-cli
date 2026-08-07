import chalk from 'chalk';
import { formatBytes } from './sizes.js';
import type { OrganizeResult } from '../types.js';

/** Left pad a value to a fixed width. */
function pad(value: string, width: number): string {
  return value.padStart(width);
}

/**
 * Render the colored summary table from an {@link OrganizeResult}.
 *
 * Columns: Category | Files | Total size | Processed
 */
export function renderSummaryTable(result: OrganizeResult): string {
  const rows = result.summary;
  const fileWidth = Math.max(
    5,
    ...rows.map((row) => String(row.files).length),
  );
  const sizeWidth = Math.max(
    10,
    ...rows.map((row) => formatBytes(row.size).length),
  );
  const processedWidth = Math.max(
    9,
    ...rows.map((row) => String(row.processed).length),
  );

  const headText = ` ${pad('Category', 0)}  ${pad('Files', fileWidth)}  ${pad(
    'Total size',
    sizeWidth,
  )}  ${pad('Processed', processedWidth)}`;

  const lines: string[] = [
    ` ${chalk.bold.cyan('Category')}  ${chalk.bold.cyan(
      pad('Files', fileWidth),
    )}  ${chalk.bold.cyan(pad('Total size', sizeWidth))}  ${chalk.bold.cyan(
      pad('Processed', processedWidth),
    )}`,
    chalk.dim('─'.repeat(headText.length)),
  ];

  for (const row of rows) {
    lines.push(
      ` ${chalk.white(row.category)}  ${chalk.yellow(
        pad(String(row.files), fileWidth),
      )}  ${chalk.yellow(pad(formatBytes(row.size), sizeWidth))}  ${chalk.green(
        pad(String(row.processed), processedWidth),
      )}`,
    );
  }

  const totalFiles = rows.reduce((sum, r) => sum + r.files, 0);
  const totalSize = rows.reduce((sum, r) => sum + r.size, 0);
  const totalProcessed = rows.reduce((sum, r) => sum + r.processed, 0);

  lines.push(chalk.dim('─'.repeat(headText.length)));
  lines.push(
    ` ${chalk.bold('TOTAL')}  ${chalk.bold.yellow(
      pad(String(totalFiles), fileWidth),
    )}  ${chalk.bold.yellow(pad(formatBytes(totalSize), sizeWidth))}  ${chalk.bold.yellow(
      pad(String(totalProcessed), processedWidth),
    )}`,
  );

  return lines.join('\n');
}