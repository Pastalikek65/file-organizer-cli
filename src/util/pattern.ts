/**
 * Minimal glob matcher used for `--exclude` patterns.
 *
 * Supported syntax:
 * - `*`  matches any run of characters except `/`
 * - `**` as a full segment matches any number of directory segments
 * - `?`  matches exactly one character except `/`
 * - `{a,b}` alternation
 *
 * Matching semantics (documented in the README):
 * - Patterns without a leading `/` are matched against the file name or the
 *   relative path at *any* depth (gitignore-style).
 * - Patterns starting with `/` are anchored to the scan root.
 *
 * @packageDocumentation
 */

const ESCAPE_RE = /[.+^${}()|[\]\\]/g;

/** Compile a single non-wildcard-segment segment into a RegExp body. */
function segmentBody(segment: string): string {
  let out = '';
  let i = 0;
  while (i < segment.length) {
    const ch = segment[i] ?? '';

    if (ch === '*') {
      out += '[^/]*';
      i += 1;
      continue;
    }

    if (ch === '?') {
      out += '[^/]';
      i += 1;
      continue;
    }

    if (ch === '{') {
      const end = segment.indexOf('}', i);
      if (end !== -1 && end > i + 1) {
        out += `(?:${segment
          .slice(i + 1, end)
          .split(',')
          .map((s) => s.replace(ESCAPE_RE, '\\$&'))
          .join('|')})`;
        i = end + 1;
        continue;
      }
    }

    out += ch.replace(ESCAPE_RE, '\\$&');
    i += 1;
  }
  return out;
}

/** Recursively translate glob segments into the regex body for headings. */
function translateSegments(segments: string[]): string {
  if (segments.length === 0) return '';
  const [head, ...rest] = segments;
  if (head === undefined) return '';
  const tail = translateSegments(rest);
  if (head === '**') {
    if (rest.length === 0) return '.*';
    return `(?:[^/]+/)*${tail}`;
  }
  if (tail === '') return segmentBody(head);
  return `${segmentBody(head)}/${tail}`;
}

/** Compile a glob pattern into a RegExp anchored to the full path. */
export function globToRegExp(pattern: string): RegExp {
  const anchored = pattern.startsWith('/');
  const segments = pattern
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .split('/')
    .filter((s) => s !== '');
  if (segments.length === 0) return /^.*$/;
  const body = translateSegments(segments);
  const prefix = anchored ? '' : '(?:[^/]+/)*';
  return new RegExp(`^${prefix}${body}$`);
}

/** Compile many glob patterns into a predicate testing a relative path. */
export function createMatcher(patterns: string[]): (path: string) => boolean {
  const compiled = patterns.map((p) => globToRegExp(p));
  return (relPath: string): boolean => compiled.some((re) => re.test(relPath));
}

/** Match a plain file name against an extension-category map. */
export function extOf(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  if (dot <= 0 || dot === fileName.length - 1) return '';
  return fileName.slice(dot + 1).toLowerCase();
}
