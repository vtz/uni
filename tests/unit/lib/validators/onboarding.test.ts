import { describe, it, expect } from 'vitest';
import { step1Schema, step2Schema, step3Schema } from '@/lib/validators/onboarding';

describe('step1Schema (Family)', () => {
  it('should accept valid family data', () => {
    const result = step1Schema.safeParse({
      family_name: 'Silva',
      primary_language: 'pt-BR',
      parent_full_name: 'Maria Silva',
      parent_relationship: 'mother',
      parent_email: 'maria@example.com',
    });
    expect(result.success).toBe(true);
  });

  it('should reject missing family name', () => {
    const result = step1Schema.safeParse({
      family_name: '',
      parent_full_name: 'Maria Silva',
      parent_relationship: 'mother',
      parent_email: 'maria@example.com',
    });
    expect(result.success).toBe(false);
  });

  it('should reject invalid email', () => {
    const result = step1Schema.safeParse({
      family_name: 'Silva',
      parent_full_name: 'Maria',
      parent_relationship: 'mother',
      parent_email: 'not-email',
    });
    expect(result.success).toBe(false);
  });
});

describe('step2Schema (Student)', () => {
  it('should accept valid student data', () => {
    const result = step2Schema.safeParse({
      student_full_name: 'Pedro Silva',
      high_school_name: 'Cypress Bay High',
      graduation_year: 2026,
    });
    expect(result.success).toBe(true);
  });

  it('should reject graduation year in the past', () => {
    const result = step2Schema.safeParse({
      student_full_name: 'Pedro',
      high_school_name: 'School',
      graduation_year: 2020,
    });
    expect(result.success).toBe(false);
  });

  it('should default citizenship to US', () => {
    const result = step2Schema.safeParse({
      student_full_name: 'Pedro',
      high_school_name: 'School',
      graduation_year: 2026,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.citizenship).toBe('US');
    }
  });
});

describe('step3Schema (Academic)', () => {
  it('should accept valid academic data', () => {
    const result = step3Schema.safeParse({
      gpa_unweighted: 3.85,
      gpa_weighted: 4.32,
      sat_total: 1420,
    });
    expect(result.success).toBe(true);
  });

  it('should reject GPA above 4.0 unweighted', () => {
    const result = step3Schema.safeParse({
      gpa_unweighted: 4.5,
    });
    expect(result.success).toBe(false);
  });

  it('should reject SAT above 1600', () => {
    const result = step3Schema.safeParse({
      gpa_unweighted: 3.5,
      sat_total: 1700,
    });
    expect(result.success).toBe(false);
  });

  it('should accept AP courses', () => {
    const result = step3Schema.safeParse({
      gpa_unweighted: 3.5,
      ap_courses: [
        { name: 'AP Calculus BC', score: 5 },
        { name: 'AP Physics 1', score: 4 },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('should reject AP score above 5', () => {
    const result = step3Schema.safeParse({
      gpa_unweighted: 3.5,
      ap_courses: [{ name: 'AP Test', score: 6 }],
    });
    expect(result.success).toBe(false);
  });

  it('should accept IB courses with level', () => {
    const result = step3Schema.safeParse({
      gpa_unweighted: 3.5,
      ib_courses: [
        { name: 'IB Math', level: 'HL', score: 7 },
        { name: 'IB English', level: 'SL', score: 5 },
      ],
    });
    expect(result.success).toBe(true);
  });
});
