import {
  OTHER_CATEGORY,
  categoryForExt,
  resolveOptions,
} from '../src/core/config.js';
import { makeOptions } from './helpers.js';

describe('resolveOptions', () => {
  it('applies defaults when nothing is provided', () => {
    const opts = resolveOptions({ dir: '/tmp' });
    expect(opts.mode).toBe('move');
    expect(opts.conflict).toBe('rename');
    expect(opts.byType).toBe(true);
    expect(opts.byDate).toBe(false);
    expect(opts.recursive).toBe(false);
    expect(opts.outputDir).toBe('/tmp');
    expect(opts.exclude).toEqual([]);
  });

  it('defaults to byType when no dimension flag is set', () => {
    const opts = resolveOptions({ dir: '/tmp' });
    expect(opts.byType).toBe(true);
  });

  it('lets CLI flags win over the config file', () => {
    const opts = resolveOptions(
      { dir: '/tmp', mode: 'move', conflict: 'keep' },
      { mode: 'copy', conflict: 'rename' },
    );
    expect(opts.mode).toBe('move');
    expect(opts.conflict).toBe('keep');
  });

  it('applies config-file dimensions as a fallback', () => {
    const opts = resolveOptions({ dir: '/tmp' }, { byDate: true, dateFormat: 'YYYY' });
    expect(opts.byDate).toBe(true);
    expect(opts.dateFormat).toBe('YYYY');
  });

  it('resolves a relative directory against the cwd', () => {
    const opts = resolveOptions({ dir: 'relative/path' });
    expect(opts.dir.includes('relative/path')).toBe(true);
    expect(opts.dir.includes('/')).toBe(true);
  });

  it('throws when size thresholds are out of order', () => {
    expect(() =>
      resolveOptions({
        dir: '/tmp',
        sizeThresholds: { smallMaxBytes: 10, mediumMaxBytes: 5, largeMaxBytes: 20 },
      }),
    ).toThrow(/sizeThresholds/);
  });

  it('throws when concurrency is below one', () => {
    expect(() => resolveOptions({ dir: '/tmp', concurrency: 0 })).toThrow(
      /concurrency/,
    );
  });
});

describe('categoryForExt', () => {
  it('maps known extensions to their category case-insensitively', () => {
    const map = makeOptions().extensionMap;
    expect(categoryForExt('JPG', map)).toBe('Images');
    expect(categoryForExt('jpg', map)).toBe('Images');
    expect(categoryForExt('txt', map)).toBe('Documents');
  });

  it('returns the fallback category for unknown extensions', () => {
    expect(categoryForExt('zzz', makeOptions().extensionMap)).toBe(OTHER_CATEGORY);
  });

  it('returns the fallback category for an empty extension', () => {
    expect(categoryForExt('', makeOptions().extensionMap)).toBe(OTHER_CATEGORY);
  });
});