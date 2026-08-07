import { createMatcher, extOf, globToRegExp } from '../src/util/pattern.js';

describe('globToRegExp', () => {
  it('matches basename patterns at any depth', () => {
    const re = globToRegExp('*.bin');
    expect(re.test('a.bin')).toBe(true);
    expect(re.test('nested/a.bin')).toBe(true);
    expect(re.test('a.txt')).toBe(false);
  });

  it('does not require a leading slash to match at any depth', () => {
    const re = globToRegExp('foo.txt');
    expect(re.test('foo.txt')).toBe(true);
    expect(re.test('sub/foo.txt')).toBe(true);
  });

  it('anchors patterns with a leading slash to the scan root', () => {
    const re = globToRegExp('/foo.txt');
    expect(re.test('foo.txt')).toBe(true);
    expect(re.test('sub/foo.txt')).toBe(false);
  });

  it('supports ** for any depth inside the pattern', () => {
    const re = globToRegExp('**/node_modules/**');
    expect(re.test('a/node_modules/b/c')).toBe(true);
    expect(re.test('node_modules/x')).toBe(true);
    expect(re.test('not_a_node_modules/x')).toBe(false);
  });

  it('supports ? wildcards within a segment', () => {
    const re = globToRegExp('file?.txt');
    expect(re.test('file1.txt')).toBe(true);
    expect(re.test('file10.txt')).toBe(false);
  });

  it('supports {a,b} alternation', () => {
    const re = globToRegExp('*.{png,jpg}');
    expect(re.test('a.png')).toBe(true);
    expect(re.test('a.jpg')).toBe(true);
    expect(re.test('a.gif')).toBe(false);
  });
});

describe('createMatcher', () => {
  it('returns true when any pattern matches', () => {
    const match = createMatcher(['*.bin', 'Archives/**']);
    expect(match('a.bin')).toBe(true);
    expect(match('sub/Archives/x.zip')).toBe(true);
    expect(match('x.zip')).toBe(false);
  });

  it('returns false for an empty pattern list', () => {
    const match = createMatcher([]);
    expect(match('anything')).toBe(false);
  });
});

describe('extOf', () => {
  it('extracts the extension without the dot', () => {
    expect(extOf('report.pdf')).toBe('pdf');
    expect(extOf('archive.tar.gz')).toBe('gz');
  });

  it('returns empty for names without an extension', () => {
    expect(extOf('README')).toBe('');
    expect(extOf('.gitignore')).toBe('');
  });
});
