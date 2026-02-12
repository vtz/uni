import type {
  CourseData,
  CourseType,
  LetterGrade,
  CourseSubject,
} from '@/lib/validators/onboarding';

// Grade point map (standard 4.0 scale)
const GRADE_POINTS: Record<LetterGrade, number> = {
  A: 4.0,
  B: 3.0,
  C: 2.0,
  D: 1.0,
  F: 0.0,
};

// Weight bonus for FL SUS weighted GPA calculation
const WEIGHT_BONUS: Record<CourseType, number> = {
  ap: 1.0,
  ib: 1.0,
  aice: 1.0,
  dual_enrollment: 1.0,
  honors: 0.5,
  regular: 0,
};

// Core subjects that factor into weighted GPA for FL SUS
const CORE_SUBJECTS: Set<CourseSubject> = new Set([
  'english',
  'math',
  'science',
  'social_studies',
  'foreign_language',
]);

export interface GPAResult {
  /** Unweighted GPA on 4.0 scale (all courses) */
  unweighted: number;
  /** FL SUS weighted GPA (core courses only, with bonus points) */
  weighted: number;
  /** Number of core courses used in weighted calculation */
  coreCoursesUsed: number;
  /** Total credits across all courses */
  totalCredits: number;
  /** Total core credits used in weighted calculation */
  totalCoreCredits: number;
}

/**
 * Calculate both unweighted and FL SUS weighted GPA from a list of courses.
 *
 * - Unweighted: all courses on 4.0 scale, no bonus
 * - Weighted: core academic courses only, +1.0 for AP/IB/AICE/DE, +0.5 for Honors
 *
 * Courses marked as "planned" (year_taken === 'planned') are excluded.
 */
export function calculateGPA(courses: CourseData[]): GPAResult {
  // Only consider completed courses (not planned)
  const completed = courses.filter((c) => c.year_taken !== 'planned');

  if (completed.length === 0) {
    return {
      unweighted: 0,
      weighted: 0,
      coreCoursesUsed: 0,
      totalCredits: 0,
      totalCoreCredits: 0,
    };
  }

  let totalUnweightedPoints = 0;
  let totalCredits = 0;
  let totalWeightedPoints = 0;
  let totalCoreCredits = 0;
  let coreCoursesUsed = 0;

  for (const course of completed) {
    const basePoints = GRADE_POINTS[course.grade];
    const credits = course.credits;

    // Unweighted: all courses, no bonus
    totalUnweightedPoints += basePoints * credits;
    totalCredits += credits;

    // Weighted: core courses only, with bonus
    if (CORE_SUBJECTS.has(course.subject)) {
      const bonus = WEIGHT_BONUS[course.type];
      totalWeightedPoints += (basePoints + bonus) * credits;
      totalCoreCredits += credits;
      coreCoursesUsed++;
    }
  }

  const unweighted = totalCredits > 0 ? totalUnweightedPoints / totalCredits : 0;
  const weighted = totalCoreCredits > 0 ? totalWeightedPoints / totalCoreCredits : 0;

  return {
    unweighted: Math.round(unweighted * 100) / 100,
    weighted: Math.round(weighted * 100) / 100,
    coreCoursesUsed,
    totalCredits,
    totalCoreCredits,
  };
}

/**
 * Calculate the GPA variant that a specific university uses.
 *
 * - University of Miami (um): uses unweighted GPA
 * - All FL SUS schools: uses weighted GPA with bonus points
 */
export function calculateUniversityGPA(
  courses: CourseData[],
  universityId: string,
): { gpa: number; scale: string } {
  const result = calculateGPA(courses);

  // University of Miami uses unweighted GPA
  if (universityId === 'um') {
    return { gpa: result.unweighted, scale: 'unweighted (4.0)' };
  }

  // All FL SUS schools use weighted GPA
  return { gpa: result.weighted, scale: 'FL SUS weighted' };
}

/**
 * Count completed + in-progress course years per subject.
 * "Planned" courses are included separately for on-track projection.
 */
export function countSubjectYears(
  courses: CourseData[],
): Record<CourseSubject, { completed: number; planned: number; total: number }> {
  const counts: Record<CourseSubject, { completed: number; planned: number; total: number }> = {
    english: { completed: 0, planned: 0, total: 0 },
    math: { completed: 0, planned: 0, total: 0 },
    science: { completed: 0, planned: 0, total: 0 },
    social_studies: { completed: 0, planned: 0, total: 0 },
    foreign_language: { completed: 0, planned: 0, total: 0 },
    elective: { completed: 0, planned: 0, total: 0 },
  };

  for (const course of courses) {
    const credits = course.credits;
    if (course.year_taken === 'planned') {
      counts[course.subject].planned += credits;
    } else {
      counts[course.subject].completed += credits;
    }
    counts[course.subject].total += credits;
  }

  return counts;
}
