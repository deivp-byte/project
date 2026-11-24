import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDateTime, formatDuration } from '../src/utils/formatters';

describe('Formatters Utility Battery', () => {
  describe('formatCurrency', () => {
    it('formats positive currency amounts as USD properly', () => {
      const formatted = formatCurrency(14.5);
      expect(formatted).toBe('$14.50');
    });

    it('formats integer amounts with two decimals', () => {
      const formatted = formatCurrency(20);
      expect(formatted).toBe('$20.00');
    });

    it('handles zero amount gracefully', () => {
      const formatted = formatCurrency(0);
      expect(formatted).toBe('$0.00');
    });
  });

  describe('formatDateTime', () => {
    it('formats standard ISO date strings', () => {
      const iso = '2026-11-18T20:30:00.000Z';
      const formatted = formatDateTime(iso);
      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
      expect(formatted).toContain('2026');
    });

    it('handles invalid or empty date gracefully without throwing RangeError', () => {
      expect(formatDateTime('')).toBe('—');
      expect(formatDateTime(null)).toBe('—');
      expect(formatDateTime(undefined)).toBe('—');
      expect(formatDateTime('fecha-invalida')).toBe('—');
    });
  });

  describe('formatDuration', () => {
    it('formats duration in minutes into hours and minutes', () => {
      expect(formatDuration(120)).toBe('2h 0m');
      expect(formatDuration(175)).toBe('2h 55m');
      expect(formatDuration(45)).toBe('0h 45m');
    });
  });
});
