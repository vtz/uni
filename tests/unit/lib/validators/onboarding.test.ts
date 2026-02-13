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
  it('should accept valid academic data with courses and SAT', () => {
    const result = step3Schema.safeParse({
      courses: [
        {
          name: 'AP Calculus BC',
          subject: 'math',
          type: 'ap',
          grade: 'A',
          credits: 1.0,
          year_taken: '11',
        },
      ],
      sat_total: 1420,
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid course grade', () => {
    const result = step3Schema.safeParse({
      courses: [
        {
          name: 'English 1',
          subject: 'english',
          type: 'regular',
          grade: 'Z',
          credits: 1.0,
          year_taken: '9',
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('should reject SAT above 1600', () => {
    const result = step3Schema.safeParse({
      sat_total: 1700,
    });
    expect(result.success).toBe(false);
  });

  it('should accept AP courses with proper schema', () => {
    const result = step3Schema.safeParse({
      courses: [
        {
          name: 'AP Calculus BC',
          subject: 'math',
          type: 'ap',
          grade: 'A',
          credits: 1.0,
          year_taken: '11',
        },
        {
          name: 'AP Physics 1',
          subject: 'science',
          type: 'ap',
          grade: 'B',
          credits: 1.0,
          year_taken: '11',
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid course type', () => {
    const result = step3Schema.safeParse({
      courses: [
        {
          name: 'Test Course',
          subject: 'math',
          type: 'invalid_type',
          grade: 'A',
          credits: 1.0,
          year_taken: '9',
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('should accept AICE and honors courses', () => {
    const result = step3Schema.safeParse({
      courses: [
        {
          name: 'AICE General Paper',
          subject: 'english',
          type: 'aice',
          grade: 'A',
          credits: 1.0,
          year_taken: '10',
        },
        {
          name: 'Honors Biology',
          subject: 'science',
          type: 'honors',
          grade: 'B',
          credits: 1.0,
          year_taken: '9',
        },
      ],
    });
    expect(result.success).toBe(true);
  });
});
