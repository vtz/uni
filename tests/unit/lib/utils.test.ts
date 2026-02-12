import { describe, it, expect } from 'vitest';
import { cn, ok, err, generateCorrelationId } from '@/lib/utils';

describe('cn (className merge)', () => {
  it('should merge class names', () => {
    expect(cn('px-2', 'py-2')).toBe('px-2 py-2');
  });

  it('should handle conflicting tailwind classes', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });

  it('should handle conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible');
  });

  it('should handle undefined and null', () => {
    expect(cn('base', undefined, null, 'end')).toBe('base end');
  });
});

describe('Result pattern', () => {
  it('ok() should create a success result', () => {
    const result = ok({ id: 1, name: 'Test' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ id: 1, name: 'Test' });
    }
  });

  it('err() should create a failure result', () => {
    const result = err('Something went wrong');
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe('Something went wrong');
    }
  });

  it('ok() should narrow type correctly', () => {
    const result = ok(42);
    expect(result.success).toBe(true);
    if (result.success) {
      const value: number = result.data;
      expect(value).toBe(42);
    }
  });

  it('err() should support typed errors', () => {
    type AppError = { code: string; message: string };
    const result = err<AppError>({ code: 'NOT_FOUND', message: 'User not found' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.code).toBe('NOT_FOUND');
    }
  });
});

describe('generateCorrelationId', () => {
  it('should generate a string starting with req_', () => {
    const id = generateCorrelationId();
    expect(id).toMatch(/^req_\d+_[a-z0-9]+$/);
  });

  it('should generate unique IDs', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateCorrelationId()));
    expect(ids.size).toBe(100);
  });
});
