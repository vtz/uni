import { describe, it, expect } from 'vitest';
import { calculateBrightFutures, estimateSavings } from '@/lib/calculators/bright-futures';

describe('calculateBrightFutures', () => {
  it('should return FAS for qualifying student', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.5,
      satTotal: 1330,
      serviceHours: 100,
    });
    expect(result.tier).toBe('FAS');
    expect(result.coveragePercent).toBe(100);
    expect(result.semesterBookStipend).toBe(300);
  });

  it('should return FMS for student meeting FMS but not FAS', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.2,
      satTotal: 1210,
      serviceHours: 80,
    });
    expect(result.tier).toBe('FMS');
    expect(result.coveragePercent).toBe(75);
  });

  it('should return null for student not meeting any tier', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 2.8,
      satTotal: 1100,
      serviceHours: 50,
    });
    expect(result.tier).toBeNull();
    expect(result.coveragePercent).toBe(0);
  });

  it('should accept ACT instead of SAT for FAS', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.8,
      actComposite: 29,
      serviceHours: 120,
    });
    expect(result.tier).toBe('FAS');
  });

  it('should accept ACT instead of SAT for FMS', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.1,
      actComposite: 25,
      serviceHours: 75,
    });
    expect(result.tier).toBe('FMS');
  });

  it('should handle GPA exactly at FAS threshold', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.5,
      satTotal: 1330,
      serviceHours: 100,
    });
    expect(result.gpaMet.fas).toBe(true);
  });

  it('should handle GPA just below FAS threshold', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.49,
      satTotal: 1500,
      serviceHours: 200,
    });
    expect(result.gpaMet.fas).toBe(false);
    expect(result.tier).toBe('FMS');
  });

  it('should list missing requirements for FAS', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.0,
      satTotal: 1200,
      serviceHours: 50,
    });
    expect(result.missingForFas.length).toBe(3);
  });

  it('should report no missing for FMS when all FMS met', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 3.2,
      satTotal: 1250,
      serviceHours: 80,
    });
    expect(result.missingForFms.length).toBe(0);
  });

  it('should handle no test scores provided', () => {
    const result = calculateBrightFutures({
      gpaWeighted: 4.0,
      serviceHours: 100,
    });
    expect(result.tier).toBeNull();
    expect(result.missingForFas.some((m) => m.includes('required'))).toBe(true);
  });
});

describe('estimateSavings', () => {
  it('should calculate FAS savings at UF', () => {
    const savings = estimateSavings('FAS', 6380, 300);
    expect(savings.annualSavings).toBe(6980);
    expect(savings.fourYearSavings).toBe(27920);
  });

  it('should calculate FMS savings at UF', () => {
    const savings = estimateSavings('FMS', 6380, 0);
    expect(savings.annualSavings).toBe(4785);
    expect(savings.fourYearSavings).toBe(19140);
  });

  it('should return 0 for no tier', () => {
    const savings = estimateSavings(null, 6380);
    expect(savings.annualSavings).toBe(0);
    expect(savings.fourYearSavings).toBe(0);
  });
});
