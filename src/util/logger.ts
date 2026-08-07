import chalk from 'chalk';

export type LogLevel = 'silent' | 'error' | 'info' | 'verbose';

let currentLevel: LogLevel = 'info';

/** Configure the global log level. */
export function setLogLevel(level: LogLevel): void {
  currentLevel = level;
}

/** Current active log level. */
export function getLogLevel(): LogLevel {
  return currentLevel;
}

/** Print an informational message (suppressed in silent mode). */
export function info(message: string): void {
  if (currentLevel === 'silent' || currentLevel === 'error') return;
  process.stdout.write(`${message}\n`);
}

/** Print a verbose/debug message (only in verbose mode). */
export function verbose(message: string): void {
  if (currentLevel !== 'verbose') return;
  process.stdout.write(chalk.dim(`  ${message}\n`));
}

/** Print a warning (suppressed only in silent mode). */
export function warn(message: string): void {
  if (currentLevel === 'silent') return;
  process.stdout.write(`${chalk.yellow('⚠ ') + message}\n`);
}

/** Print an error message to stderr. */
export function error(message: string): void {
  if (currentLevel === 'silent') return;
  process.stderr.write(`${chalk.red('✖ ') + message}\n`);
}

/** Print a success message. */
export function success(message: string): void {
  if (currentLevel === 'silent') return;
  process.stdout.write(`${chalk.green('✔ ') + message}\n`);
}

/** Colored log helpers for per-file operations. */
export const icons = {
  move: chalk.blue('→'),
  copy: chalk.magenta('⇒'),
  skip: chalk.dim('·'),
  error: chalk.red('✖'),
};
