import { logger } from '@/lib/logger';

/**
 * Lightweight metrics collector for the 4 Golden Signals.
 * In production, this would forward to a proper observability backend
 * (Datadog, Grafana, etc.). For now, it logs structured metrics.
 */

export interface MetricPoint {
  name: string;
  value: number;
  unit: string;
  tags: Record<string, string>;
  timestamp: number;
}

class MetricsCollector {
  private buffer: MetricPoint[] = [];
  private readonly flushInterval = 10_000; // 10 seconds
  private readonly maxBufferSize = 1000;

  constructor() {
    if (typeof setInterval !== 'undefined') {
      setInterval(() => this.flush(), this.flushInterval);
    }
  }

  /**
   * Record a latency measurement.
   */
  recordLatency(name: string, durationMs: number, tags: Record<string, string> = {}): void {
    this.record({
      name: `latency.${name}`,
      value: durationMs,
      unit: 'ms',
      tags,
      timestamp: Date.now(),
    });
  }

  /**
   * Increment a counter (traffic, errors).
   */
  increment(name: string, value: number = 1, tags: Record<string, string> = {}): void {
    this.record({
      name: `counter.${name}`,
      value,
      unit: 'count',
      tags,
      timestamp: Date.now(),
    });
  }

  /**
   * Record a gauge value (saturation).
   */
  gauge(name: string, value: number, unit: string, tags: Record<string, string> = {}): void {
    this.record({
      name: `gauge.${name}`,
      value,
      unit,
      tags,
      timestamp: Date.now(),
    });
  }

  /**
   * Record a metric to the buffer.
   */
  private record(point: MetricPoint): void {
    this.buffer.push(point);

    if (this.buffer.length >= this.maxBufferSize) {
      this.flush();
    }
  }

  /**
   * Flush buffered metrics.
   * In production: send to observability backend.
   * For now: structured log output.
   */
  flush(): void {
    if (this.buffer.length === 0) return;

    const batch = this.buffer.splice(0);
    logger.info({ metricsBatch: batch.length, metrics: batch }, 'Metrics flush');
  }
}

// Singleton metrics collector
export const metrics = new MetricsCollector();
