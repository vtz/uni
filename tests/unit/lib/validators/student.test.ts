import { describe, it, expect } from 'vitest';
import {
  studentProfileSchema,
  extracurricularSchema,
  honorAwardSchema,
} from '@/lib/validators/student';

describe('studentProfileSchema', () => {
  it('should accept a valid minimal student profile', () => {
    const result = studentProfileSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('should accept a fully populated student profile', () => {
    const result = studentProfileSchema.safeParse({
      high_school_name: 'Cypress Bay High School',
      high_school_city: 'Weston',
      high_school_state: 'FL',
      graduation_year: 2026,
      gpa_unweighted: 3.85,
      gpa_weighted: 4.32,
      sat_total: 1420,
      sat_reading: 710,
      sat_math: 710,
      act_composite: 32,
      bright_futures_eligible: true,
      bright_futures_tier: 'FAS',
      service_hours: 120,
      intended_major: 'Computer Science',
      alternate_majors: ['Data Science', 'Engineering'],
      campus_size_preference: 'large',
      is_first_generation: true,
      extracurriculars: [
        {
          activity: 'Debate Club',
          role: 'President',
          years: 3,
          hours_per_week: 10,
          description: 'Led team to states',
        },
      ],
      honors_awards: [{ name: 'National Merit Semifinalist', level: 'national', year: 2025 }],
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid GPA above 4.0 unweighted', () => {
    const result = studentProfileSchema.safeParse({ gpa_unweighted: 4.5 });
    expect(result.success).toBe(false);
  });

  it('should reject SAT scores out of range', () => {
    const result = studentProfileSchema.safeParse({ sat_total: 1700 });
    expect(result.success).toBe(false);
  });

  it('should reject ACT scores above 36', () => {
    const result = studentProfileSchema.safeParse({ act_composite: 37 });
    expect(result.success).toBe(false);
  });

  it('should reject invalid Bright Futures tier', () => {
    const result = studentProfileSchema.safeParse({ bright_futures_tier: 'INVALID' });
    expect(result.success).toBe(false);
  });
});

describe('extracurricularSchema', () => {
  it('should accept a valid extracurricular', () => {
    const result = extracurricularSchema.safeParse({
      activity: 'Soccer',
      role: 'Captain',
      years: 4,
      hours_per_week: 15,
    });
    expect(result.success).toBe(true);
  });

  it('should reject empty activity name', () => {
    const result = extracurricularSchema.safeParse({
      activity: '',
      role: 'Member',
      years: 1,
      hours_per_week: 5,
    });
    expect(result.success).toBe(false);
  });
});

describe('honorAwardSchema', () => {
  it('should accept a valid honor/award', () => {
    const result = honorAwardSchema.safeParse({
      name: 'AP Scholar with Distinction',
      level: 'national',
      year: 2025,
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid level', () => {
    const result = honorAwardSchema.safeParse({
      name: 'Test Award',
      level: 'galaxy',
      year: 2025,
    });
    expect(result.success).toBe(false);
  });
});
