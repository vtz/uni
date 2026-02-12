import { describe, it, expect } from 'vitest';
import { calculateErrorBudget, SLIs, SLOs } from '@/lib/sre/slo';

describe('calculateErrorBudget', () => {
  it('should calculate error budget for 99.5% SLO over 30 days', () => {
    const budget = calculateErrorBudget(99.5, 30, 0);
    expect(budget.totalBudgetMinutes).toBeCloseTo(216, 0);
    expect(budget.remainingPercent).toBe(100);
    expect(budget.consumedMinutes).toBe(0);
  });

  it('should show consumed budget correctly', () => {
    const budget = calculateErrorBudget(99.5, 30, 108);
    expect(budget.remainingPercent).toBeCloseTo(50, 0);
  });

  it('should not go below 0% remaining', () => {
    const budget = calculateErrorBudget(99.5, 30, 500);
    expect(budget.remainingPercent).toBe(0);
  });

  it('should calculate for 7-day windows', () => {
    const budget = calculateErrorBudget(98, 7, 0);
    // 7 days = 10080 min, 2% budget = 201.6 min
    expect(budget.totalBudgetMinutes).toBeCloseTo(201.6, 0);
  });
});

describe('SLI definitions', () => {
  it('should have all 4 golden signals covered', () => {
    const signals = new Set(Object.values(SLIs).map((s) => s.goldenSignal));
    expect(signals).toContain('latency');
    expect(signals).toContain('traffic');
    expect(signals).toContain('errors');
    expect(signals).toContain('saturation');
  });

  it('should have units for all SLIs', () => {
    for (const sli of Object.values(SLIs)) {
      expect(sli.unit).toBeTruthy();
    }
  });
});

describe('SLO definitions', () => {
  it('should have at least one SLO', () => {
    expect(SLOs.length).toBeGreaterThan(0);
  });

  it('should reference valid SLI names', () => {
    const sliNames = Object.keys(SLIs);
    for (const slo of SLOs) {
      expect(sliNames).toContain(slo.sli);
    }
  });

  it('should have valid target values', () => {
    for (const slo of SLOs) {
      expect(slo.target).toBeGreaterThan(0);
    }
  });
});
