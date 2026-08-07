import type { SizeTier, SizeThresholds } from '../types.js';

/**
 * Human readable helpers for bytes and size tiers.
 *
 * @packageDocumentation
 */

/** Format a byte count into a compact human readable string. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const exponent = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / Math.pow(1024, exponent);
  const digits = value >= 100 || exponent === 0 ? 0 : value >= 10 ? 1 : 2;
  return `${value.toFixed(digits)} ${units[exponent]}`;
}

/**
 * Classify a byte count into a size tier.
 *
 * Thresholds are exclusive upper bounds: a file of exactly `smallMaxBytes`
 * is still "small".
 */
export function tierForSize(size: number, thresholds: SizeThresholds): SizeTier {
  if (size < thresholds.smallMaxBytes) return 'small';
  if (size < thresholds.mediumMaxBytes) return 'medium';
  if (size < thresholds.largeMaxBytes) return 'large';
  return 'huge';
}

/** Human readable labels for size tiers used as folder names. */
export const TIER_LABELS: Record<SizeTier, string> = {
  small: 'Small (<1 MB)',
  medium: 'Medium (<100 MB)',
  large: 'Large (<1 GB)',
  huge: 'Huge (≥1 GB)',
};