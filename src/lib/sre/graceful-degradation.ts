import { logger } from '@/lib/logger';
import { metrics } from './metrics';

/**
 * Circuit breaker for external service calls (AI providers, etc.).
 * Implements graceful degradation pattern from Google SRE.
 */

type CircuitState = 'closed' | 'open' | 'half-open';

interface CircuitBreakerOptions {
  name: string;
  failureThreshold: number; // failures before opening
  resetTimeoutMs: number; // time before trying half-open
  successThreshold: number; // successes in half-open to close
}

export class CircuitBreaker {
  private state: CircuitState = 'closed';
  private failureCount = 0;
  private successCount = 0;
  private lastFailureTime = 0;
  private readonly options: CircuitBreakerOptions;

  constructor(options: CircuitBreakerOptions) {
    this.options = options;
  }

  async execute<T>(fn: () => Promise<T>, fallback?: () => Promise<T>): Promise<T> {
    if (this.state === 'open') {
      if (Date.now() - this.lastFailureTime > this.options.resetTimeoutMs) {
        this.state = 'half-open';
        logger.info({ circuit: this.options.name }, 'Circuit breaker half-open');
      } else if (fallback) {
        metrics.increment('circuit_breaker.fallback', 1, { name: this.options.name });
        logger.warn({ circuit: this.options.name }, 'Circuit open, using fallback');
        return fallback();
      } else {
        throw new Error(`Circuit breaker "${this.options.name}" is open`);
      }
    }

    try {
      const result = await fn();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      if (fallback && this.getState() === 'open') {
        metrics.increment('circuit_breaker.fallback', 1, { name: this.options.name });
        return fallback();
      }
      throw error;
    }
  }

  private onSuccess(): void {
    if (this.state === 'half-open') {
      this.successCount++;
      if (this.successCount >= this.options.successThreshold) {
        this.state = 'closed';
        this.failureCount = 0;
        this.successCount = 0;
        logger.info({ circuit: this.options.name }, 'Circuit breaker closed');
      }
    } else {
      this.failureCount = 0;
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    metrics.increment('circuit_breaker.failure', 1, { name: this.options.name });

    if (this.failureCount >= this.options.failureThreshold) {
      this.state = 'open';
      logger.error(
        { circuit: this.options.name, failures: this.failureCount },
        'Circuit breaker opened',
      );
    }
  }

  getState(): CircuitState {
    return this.state;
  }
}

/**
 * Pre-configured circuit breakers for external services.
 */
export const aiCircuitBreaker = new CircuitBreaker({
  name: 'openai',
  failureThreshold: 5,
  resetTimeoutMs: 30_000,
  successThreshold: 3,
});

export const supabaseCircuitBreaker = new CircuitBreaker({
  name: 'supabase',
  failureThreshold: 10,
  resetTimeoutMs: 15_000,
  successThreshold: 2,
});
