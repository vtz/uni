import { describe, it, expect } from 'vitest';
import { CircuitBreaker } from '@/lib/sre/graceful-degradation';

describe('CircuitBreaker', () => {
  it('should start in closed state', () => {
    const cb = new CircuitBreaker({
      name: 'test',
      failureThreshold: 3,
      resetTimeoutMs: 1000,
      successThreshold: 2,
    });
    expect(cb.getState()).toBe('closed');
  });

  it('should stay closed on success', async () => {
    const cb = new CircuitBreaker({
      name: 'test',
      failureThreshold: 3,
      resetTimeoutMs: 1000,
      successThreshold: 2,
    });

    const result = await cb.execute(async () => 'ok');
    expect(result).toBe('ok');
    expect(cb.getState()).toBe('closed');
  });

  it('should open after reaching failure threshold', async () => {
    const cb = new CircuitBreaker({
      name: 'test',
      failureThreshold: 2,
      resetTimeoutMs: 1000,
      successThreshold: 1,
    });

    const failFn = async () => {
      throw new Error('fail');
    };

    await expect(cb.execute(failFn)).rejects.toThrow('fail');
    expect(cb.getState()).toBe('closed');

    await expect(cb.execute(failFn)).rejects.toThrow('fail');
    expect(cb.getState()).toBe('open');
  });

  it('should use fallback when circuit is open', async () => {
    const cb = new CircuitBreaker({
      name: 'test',
      failureThreshold: 1,
      resetTimeoutMs: 60_000,
      successThreshold: 1,
    });

    const failFn = async () => {
      throw new Error('fail');
    };
    const fallbackFn = async () => 'fallback-value';

    // Trigger open
    await expect(cb.execute(failFn)).rejects.toThrow();
    expect(cb.getState()).toBe('open');

    // Should use fallback
    const result = await cb.execute(failFn, fallbackFn);
    expect(result).toBe('fallback-value');
  });

  it('should transition to half-open after timeout', async () => {
    const cb = new CircuitBreaker({
      name: 'test',
      failureThreshold: 1,
      resetTimeoutMs: 100, // very short for testing
      successThreshold: 1,
    });

    const failFn = async () => {
      throw new Error('fail');
    };

    await expect(cb.execute(failFn)).rejects.toThrow();
    expect(cb.getState()).toBe('open');

    // Wait for reset timeout
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Next call should attempt (half-open)
    const result = await cb.execute(async () => 'recovered');
    expect(result).toBe('recovered');
    expect(cb.getState()).toBe('closed');
  });
});
