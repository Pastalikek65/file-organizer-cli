import { readdir, readFile, stat } from 'node:fs/promises';
import mock from 'mock-fs';
import path from 'node:path';
import { buildPlan, organize } from '../src/core/organizer.js';
import { scanDirectory } from '../src/core/scanner.js';
import { makeOptions } from './helpers.js';

afterEach(() => {
  mock.restore();
});

async function listTree(root: string): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string): Promise<void> {
    for (const dirent of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, dirent.name);
      if (dirent.isDirectory()) await walk(full);
      else out.push(path.relative(root, full).split(path.sep).join('/'));
    }
  }
  await walk(root);
  return out.sort();
}

describe('buildPlan', () => {
  it('assigns target paths under the output root', async () => {
    mock({ '/work': { 'a.jpg': 'x', 'b.txt': 'y' } });
    const { entries } = await scanDirectory('/work', makeOptions());
    const plan = buildPlan(entries, makeOptions({ outputDir: '/dest' }));
    expect(plan).toHaveLength(2);
    for (const item of plan) {
      expect(item.targetPath).toMatch(/^\/dest\/.+\/.+$/);
      expect(item.targetPath).not.toContain(path.sep + path.sep);
    }
  });
});

describe('organize (move)', () => {
  it('moves files into category folders and removes the originals', async () => {
    mock({
      '/work': { 'a.jpg': 'img', 'b.txt': 'text', 'c.log': 'log' },
    });
    const options = makeOptions({ dir: '/work', outputDir: '/work' });

    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);
    expect(result.actions.moved).toBe(3);
    expect(await listTree('/work')).toEqual(
      ['Images/a.jpg', 'Other/c.log', 'Documents/b.txt'].sort(),
    );

    const moved = await stat('/work/Images/a.jpg');
    expect(moved.isFile()).toBe(true);
    await expect(stat('/work/a.jpg')).rejects.toThrow();
  });

  it('copies files and leaves the originals when mode is copy', async () => {
    mock({ '/work': { 'a.jpg': 'img' } });
    const options = makeOptions({
      dir: '/work',
      outputDir: '/work',
      mode: 'copy',
    });

    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);
    expect(result.actions.copied).toBe(1);
    expect(await readFile('/work/a.jpg', 'utf8')).toBe('img');
    expect(await readFile('/work/Images/a.jpg', 'utf8')).toBe('img');
  });
});

describe('conflict strategies', () => {
  it('skips and reports a conflict when strategy is keep', async () => {
    mock({
      '/work': { 'a.jpg': 'orig' },
      '/work/Images': { 'a.jpg': 'existing' },
    });
    const options = makeOptions({
      dir: '/work',
      outputDir: '/work',
      conflict: 'keep',
    });

    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);
    expect(result.actions.conflict).toBe(1);
    expect(await readFile('/work/Images/a.jpg', 'utf8')).toBe('existing');
    expect(await readFile('/work/a.jpg', 'utf8')).toBe('orig');
  });

  it('renames the incoming file when strategy is rename', async () => {
    mock({
      '/work': { 'a.jpg': 'img' },
      '/work/Images': { 'a.jpg': 'existing' },
    });
    const options = makeOptions({
      dir: '/work',
      outputDir: '/work',
      conflict: 'rename',
    });

    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);
    expect(result.actions.moved).toBe(1);
    expect(await readFile('/work/Images/a (1).jpg', 'utf8')).toBe('img');
    expect(await readFile('/work/Images/a.jpg', 'utf8')).toBe('existing');
  });

  it('overwrites the destination when strategy is overwrite', async () => {
    mock({
      '/work': { 'a.jpg': 'img' },
      '/work/Images': { 'a.jpg': 'existing' },
    });
    const options = makeOptions({
      dir: '/work',
      outputDir: '/work',
      conflict: 'overwrite',
    });

    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);
    expect(result.actions.moved).toBe(1);
    expect(await readFile('/work/Images/a.jpg', 'utf8')).toBe('img');
  });
});

describe('dry run', () => {
  it('reports planned operations without touching the filesystem', async () => {
    mock({ '/work': { 'a.jpg': 'img' } });
    const options = makeOptions({
      dir: '/work',
      outputDir: '/work',
      dryRun: true,
    });

    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);
    expect(result.actions.moved).toBe(1);
    expect(await readFile('/work/a.jpg', 'utf8')).toBe('img');
    await expect(stat('/work/Images/a.jpg')).rejects.toThrow();
  });
});

describe('summary', () => {
  it('aggregates per-category counts and sizes', async () => {
    mock({
      '/work': { 'a.jpg': 'aaa', 'b.jpg': 'bb', 'c.txt': 'cccc' },
    });
    const options = makeOptions({ dir: '/work', outputDir: '/work' });
    const { entries } = await scanDirectory('/work', options);
    const result = await organize(entries, [], options);

    expect(result.scanned).toBe(3);
    const images = result.summary.find((s) => s.category === 'Images');
    expect(images?.files).toBe(2);
    expect(images?.size).toBe(5);
    expect(result.actions.moved).toBe(3);
  });
});
