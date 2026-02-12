import { describe, it, expect } from 'vitest';
import { familyProfileSchema, familyMemberSchema } from '@/lib/validators/family';

describe('familyProfileSchema', () => {
  it('should accept a valid family profile with one member', () => {
    const result = familyProfileSchema.safeParse({
      name: 'Silva Family',
      country_of_origin: 'Brazil',
      primary_language: 'pt-BR',
      members: [{ full_name: 'Maria Silva', relationship: 'mother', email: 'maria@example.com' }],
    });
    expect(result.success).toBe(true);
  });

  it('should reject a family with no members', () => {
    const result = familyProfileSchema.safeParse({
      name: 'Empty Family',
      members: [],
    });
    expect(result.success).toBe(false);
  });

  it('should accept valid income ranges', () => {
    const ranges = ['<50k', '50k-100k', '100k-150k', '150k+'] as const;
    for (const range of ranges) {
      const result = familyProfileSchema.safeParse({
        name: 'Test',
        household_income_range: range,
        members: [{ full_name: 'Test Person', relationship: 'guardian' }],
      });
      expect(result.success).toBe(true);
    }
  });

  it('should reject invalid income range', () => {
    const result = familyProfileSchema.safeParse({
      name: 'Test',
      household_income_range: '1M+',
      members: [{ full_name: 'Test', relationship: 'mother' }],
    });
    expect(result.success).toBe(false);
  });
});

describe('familyMemberSchema', () => {
  it('should accept all valid relationships', () => {
    const relationships = ['mother', 'father', 'guardian', 'stepparent', 'other'] as const;
    for (const rel of relationships) {
      const result = familyMemberSchema.safeParse({
        full_name: 'Test Person',
        relationship: rel,
      });
      expect(result.success).toBe(true);
    }
  });

  it('should reject invalid email format', () => {
    const result = familyMemberSchema.safeParse({
      full_name: 'Test',
      relationship: 'mother',
      email: 'not-an-email',
    });
    expect(result.success).toBe(false);
  });
});
