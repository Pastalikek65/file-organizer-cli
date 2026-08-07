import { formatBytes, tierForSize } from '../src/util/sizes.js';
import { makeOptions } from './helpers.js';

describe('formatBytes', () => {
  it('formats zero', () => {
    expect(formatBytes(0)).toBe('0 B');
  });

  it('keeps byte counts below one thousand', () => {
    expect(formatBytes(512)).toBe('512 B');
  });

  it('converts to KB/MB/GB as numbers grow', () => {
    expect(formatBytes(1024)).toBe('1.00 KB');
    expect(formatBytes(1024 * 1024)).toBe('1.00 MB');
    expect(formatBytes(1024 * 1024 * 1024 * 5)).toBe('5.00 GB');
  });

  it('handles invalid input gracefully', () => {
    expect(formatBytes(-1)).toBe('0 B');
    expect(formatBytes(NaN)).toBe('0 B');
  });
});

describe('tierForSize', () => {
  it('splits sizes into the configured tiers', () => {
    const t = makeOptions().sizeThresholds;
    expect(tierForSize(0, t)).toBe('small');
    expect(tierForSize(1023, t)).toBe('small');
    expect(tierForSize(1024, t)).toBe('medium'); // boundary is exclusive
    expect(tierForSize(1025, t)).toBe('medium');
    expect(tierForSize(1024 * 1024 + 1, t)).toBe('large');
    expect(tierForSize(1024 * 1024 * 1024 + 1, t)).toBe('huge');
  });
});
