/**
 * Shared fixtures and helpers for the test suite.
 */

import type { OrganizeOptions } from '../src/types.js';

/** A valid, fully-populated options object with sensible defaults. */
export function makeOptions(overrides: Partial<OrganizeOptions> = {}): OrganizeOptions {
  return {
    dir: '/work',
    outputDir: '/work',
    mode: 'move',
    conflict: 'rename',
    recursive: false,
    maxDepth: 0,
    includeHidden: false,
    exclude: [],
    byType: true,
    byDate: false,
    bySize: false,
    dateFormat: 'YYYY-MM',
    sizeThresholds: {
      smallMaxBytes: 1024,
      mediumMaxBytes: 1024 * 1024,
      largeMaxBytes: 1024 * 1024 * 1024,
    },
    extensionMap: { jpg: 'Images', txt: 'Documents' },
    verbose: false,
    dryRun: false,
    report: null,
    concurrency: 4,
    ...overrides,
  };
}
