import { describe, it, expect } from 'vitest';

// Example utility functions for testing
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const formatCurrency = (amount: number, currency: string = 'VND'): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency,
  }).format(amount);
};

export const parseQueryString = (queryString: string): Record<string, string> => {
  const params = new URLSearchParams(queryString);
  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
};

// Tests
describe('Utility Functions', () => {
  describe('validateEmail', () => {
    it('should validate correct email format', () => {
      expect(validateEmail('test@example.com')).toBe(true);
      expect(validateEmail('user+tag@domain.co.uk')).toBe(true);
    });

    it('should reject invalid email format', () => {
      expect(validateEmail('invalid-email')).toBe(false);
      expect(validateEmail('test@')).toBe(false);
      expect(validateEmail('@example.com')).toBe(false);
    });
  });

  describe('formatCurrency', () => {
    it('should format currency correctly', () => {
      const formatted = formatCurrency(1000000, 'VND');
      expect(formatted).toContain('1.000.000');
    });

    it('should default to VND', () => {
      const formatted = formatCurrency(500000);
      expect(formatted).toContain('₫');
    });
  });

  describe('parseQueryString', () => {
    it('should parse query string correctly', () => {
      const params = parseQueryString('page=1&sort=name&filter=active');
      expect(params).toEqual({
        page: '1',
        sort: 'name',
        filter: 'active',
      });
    });

    it('should handle empty query string', () => {
      const params = parseQueryString('');
      expect(Object.keys(params)).toHaveLength(0);
    });
  });
});
