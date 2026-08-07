/**
 * file-organizer-cli — public API.
 *
 * Programmatic entry points for the organizer, mirroring what the CLI exposes.
 *
 * @module
 */

export { runOrganize } from './commands/organize.js';
export { scanDirectory } from './core/scanner.js';
export { categorizeFile, formatDateBucket, categoryLabel } from './core/categorizer.js';
export { organize, buildPlan, buildSummary } from './core/organizer.js';
export {
  loadConfigFile,
  resolveOptions,
  DEFAULT_OPTIONS,
  OTHER_CATEGORY,
} from './core/config.js';
export { formatBytes, tierForSize } from './util/sizes.js';
export { globToRegExp, createMatcher, extOf } from './util/pattern.js';
export { renderSummaryTable } from './util/table.js';
export { setLogLevel } from './util/logger.js';

export type * from './types.js';