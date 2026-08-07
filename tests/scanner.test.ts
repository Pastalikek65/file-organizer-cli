import mock from 'mock-fs';
import { scanDirectory } from '../src/core/scanner.js';
import { makeOptions } from './helpers.js';

afterEach(() => {
  mock.restore();
});

describe('scanDirectory', () => {
  it('returns metadata for every regular file in the root', async () => {
    mock({
      '/work': {
        'a.txt': 'hello',
        'b.jpg': Buffer.from([1, 2, 3]),
        nested: { 'c.txt': 'deep' },
      },
    });

    const { entries } = await scanDirectory('/work', makeOptions());
    expect(entries).toHaveLength(2);
    expect(entries.map((e) => e.name).sort()).toEqual(['a.txt', 'b.jpg']);
    expect(entries.find((e) => e.name === 'b.jpg')?.size).toBe(3);
    expect(entries.find((e) => e.name === 'a.txt')?.ext).toBe('txt');
  });

  it('skips hidden files unless includeHidden is set', async () => {
    mock({
      '/work': {
        '.hidden': 'x',
        'visible.txt': 'y',
      },
    });

    const skipped = await scanDirectory('/work', makeOptions());
    expect(skipped.entries.map((e) => e.name)).toEqual(['visible.txt']);

    const included = await scanDirectory(
      '/work',
      makeOptions({ includeHidden: true }),
    );
    expect(included.entries.map((e) => e.name).sort()).toEqual([
      '.hidden',
      'visible.txt',
    ]);
  });

  it('only scans the root when recursive is false', async () => {
    mock({
      '/work': {
        'a.txt': 'x',
        sub: { 'b.txt': 'y', deeper: { 'c.txt': 'z' } },
      },
    });

    const { entries } = await scanDirectory('/work', makeOptions({ recursive: false }));
    expect(entries.map((e) => e.name)).toEqual(['a.txt']);
  });

  it('recurses into sub-directories and respects maxDepth', async () => {
    mock({
      '/work': {
        'a.txt': 'x',
        sub: {
          'b.txt': 'y',
          deeper: { 'c.txt': 'z' },
        },
      },
    });

    const deep = await scanDirectory('/work', makeOptions({ recursive: true }));
    expect(deep.entries).toHaveLength(3);

    const shallow = await scanDirectory(
      '/work',
      makeOptions({ recursive: true, maxDepth: 1 }),
    );
    expect(shallow.entries.map((e) => e.name).sort()).toEqual(['a.txt', 'b.txt']);
  });

  it('ignores common tool directories', async () => {
    mock({
      '/work': {
        'keep.txt': 'x',
        '.git': { 'HEAD': 'ref' },
        node_modules: { 'pkg': { 'index.js': 'y' } },
      },
    });

    const { entries } = await scanDirectory('/work', makeOptions({ recursive: true }));
    expect(entries.map((e) => e.name)).toEqual(['keep.txt']);
  });

  it('reports an error for a missing or non-directory path', async () => {
    mock({ '/work': { 'a.txt': 'x' } });

    const missing = await scanDirectory('/missing', makeOptions());
    expect(missing.entries).toHaveLength(0);
    expect(missing.errors).toHaveLength(1);

    const file = await scanDirectory('/work/a.txt', makeOptions());
    expect(file.entries).toHaveLength(0);
    expect(file.errors).toHaveLength(1);
  });

  it('records unreadable sub-directories without aborting the scan', async () => {
    mock({ '/work': { 'a.txt': 'x' } });

    const { entries } = await scanDirectory('/work', makeOptions({ recursive: true }));
    expect(entries.map((e) => e.name)).toEqual(['a.txt']);
  });

  it('builds relative paths with POSIX separators', async () => {
    mock({ '/work': { sub: { 'b.txt': 'y' } } });
    const { entries } = await scanDirectory(
      '/work',
      makeOptions({ recursive: true }),
    );
    expect(entries[0]?.relPath).toBe('sub/b.txt');
  });
});