import { categorizeFile, formatDateBucket } from '../src/core/categorizer.js';
import type { FileEntry } from '../src/types.js';
import { makeOptions } from './helpers.js';

function entry(overrides: Partial<FileEntry> = {}): FileEntry {
  return {
    absPath: '/work/report.txt',
    name: 'report.txt',
    ext: 'txt',
    size: 42,
    mtimeMs: Date.parse('2024-03-15T10:00:00Z'),
    ctimeMs: Date.parse('2024-03-15T10:00:00Z'),
    birthtimeMs: Date.parse('2024-03-15T10:00:00Z'),
    relPath: 'report.txt',
    ...overrides,
  };
}

describe('categorizeFile', () => {
  it('categorizes by type using the extension map', () => {
    const options = makeOptions({ byType: true, byDate: false, bySize: false });
    expect(categorizeFile(entry({ name: 'photo.jpg', ext: 'jpg' }), options).categoryPath).toBe(
      'Images',
    );
  });

  it('categorizes by date bucket', () => {
    const options = makeOptions({ byType: false, byDate: true, bySize: false });
    const { categoryPath } = categorizeFile(entry(), options);
    expect(categoryPath).toBe('2024-03');
  });

  it('falls back to mtime when birthtime is unavailable', () => {
    const options = makeOptions({ byType: false, byDate: true, bySize: false });
    const { categoryPath } = categorizeFile(entry({ birthtimeMs: 0 }), options);
    expect(categoryPath).toBe('2024-03');
  });

  it('categorizes by size tier', () => {
    const options = makeOptions({ byType: false, byDate: false, bySize: true });
    const { categoryPath } = categorizeFile(
      entry({ size: 512 * 1024 }), // 512 KB — inside the medium tier
      options,
    );
    expect(categoryPath).toBe('Medium (<100 MB)');
  });

  it('combines multiple dimensions with slash separators', () => {
    const options = makeOptions({ byType: true, byDate: true, bySize: true });
    const { categoryPath } = categorizeFile(
      entry({ name: 'photo.jpg', ext: 'jpg', size: 100 }),
      options,
    );
    expect(categoryPath).toBe('Images/2024-03/Small (<1 MB)');
  });
});

describe('formatDateBucket', () => {
  const ms = Date.parse('2024-03-05T12:00:00Z');

  it('formats year-month', () => {
    expect(formatDateBucket(ms, 'YYYY-MM')).toBe('2024-03');
  });

  it('formats full date', () => {
    expect(formatDateBucket(ms, 'YYYY-MM-DD')).toBe('2024-03-05');
  });

  it('formats year only', () => {
    expect(formatDateBucket(ms, 'YYYY')).toBe('2024');
  });
});
