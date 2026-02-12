import type { CourseData } from '@/lib/validators/onboarding';
import type { University } from '@/lib/universities-data';
import { calculateUniversityGPA, countSubjectYears } from './gpa';

export type GPAStatus = 'above' | 'in_range' | 'below' | 'unknown';
export type CompatibilityStatus = 'on_track' | 'at_risk' | 'missing_requirements';

export interface MissingSubject {
  subject: string;
  label: string;
  have: number;
  need: number;
}

export interface UniversityCompatibility {
  universityId: string;
  shortName: string;
  status: CompatibilityStatus;
  missingSubjects: MissingSubject[];
  gpaStatus: GPAStatus;
  gpaValue: number;
  gpaScale: string;
  gpa25th?: number;
  gpa75th?: number;
  testScoreStatus: GPAStatus;
  warnings: string[];
}

/**
 * Given the graduation year, determine the student's current grade level.
 * E.g., if graduation_year is 2026 and current date is Feb 2026, they are in 12th grade.
 */
function getCurrentGradeLevel(graduationYear: number): number {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0 = Jan

  // School year runs Aug-June. If we're in Jan-June, current school year started last Aug.
  const schoolYearStart = currentMonth >= 7 ? currentYear : currentYear - 1;

  // If graduation year is 2026 and school year started 2025 -> 12th grade
  // graduation year - schoolYearStart = years left (1 means 12th)
  const yearsUntilGrad = graduationYear - schoolYearStart;

  if (yearsUntilGrad <= 0) return 12; // Already graduated or in final year
  if (yearsUntilGrad === 1) return 12;
  if (yearsUntilGrad === 2) return 11;
  if (yearsUntilGrad === 3) return 10;
  return 9;
}

/**
 * Check a student's courses and scores against a list of universities' requirements.
 */
export function checkRequirements(
  courses: CourseData[],
  graduationYear: number,
  universities: University[],
  testScores?: {
    sat_total?: number;
    act_composite?: number;
  },
): UniversityCompatibility[] {
  const subjectYears = countSubjectYears(courses);
  const currentGrade = getCurrentGradeLevel(graduationYear);

  return universities.map((uni) => {
    const warnings: string[] = [];
    const missingSubjects: MissingSubject[] = [];

    // 1. Check subject year requirements
    const reqs = uni.requirements;
    if (reqs) {
      const subjectChecks: { key: string; label: string; need: number | undefined }[] = [
        { key: 'english', label: 'English', need: reqs.required_years_english },
        { key: 'math', label: 'Math', need: reqs.required_years_math },
        { key: 'science', label: 'Science', need: reqs.required_years_science },
        {
          key: 'social_studies',
          label: 'Social Studies',
          need: reqs.required_years_social_studies,
        },
        {
          key: 'foreign_language',
          label: 'Foreign Language',
          need: reqs.required_years_foreign_language,
        },
      ];

      for (const check of subjectChecks) {
        if (check.need === undefined) continue;
        const subjectData = subjectYears[check.key as keyof typeof subjectYears];
        const have = subjectData.total; // completed + planned

        if (have < check.need) {
          missingSubjects.push({
            subject: check.key,
            label: check.label,
            have: Math.round(have * 10) / 10,
            need: check.need,
          });
        }
      }

      // On-track check: given current grade, are they behind?
      if (currentGrade <= 11) {
        for (const check of subjectChecks) {
          if (check.need === undefined) continue;
          const subjectData = subjectYears[check.key as keyof typeof subjectYears];
          const completed = subjectData.completed;
          // Expected completion rate: roughly need / 4 years per year
          // By end of 9th grade: ~25%, 10th: ~50%, 11th: ~75%
          const yearsCompleted = currentGrade - 8; // 9th=1, 10th=2, 11th=3
          const expectedByNow = (check.need * yearsCompleted) / 4;

          if (completed < expectedByNow - 0.5) {
            warnings.push(
              `Behind on ${check.label}: ${completed} year(s) completed vs. ~${Math.round(expectedByNow * 10) / 10} expected by grade ${currentGrade}`,
            );
          }
        }
      }
    }

    // 2. GPA competitiveness
    const { gpa, scale } = calculateUniversityGPA(courses, uni.university_id);
    let gpaStatus: GPAStatus = 'unknown';
    const gpa25 = uni.admission.gpa_admitted_25th;
    const gpa75 = uni.admission.gpa_admitted_75th;

    if (gpa > 0 && gpa25 !== undefined) {
      if (gpa75 !== undefined && gpa >= gpa75) {
        gpaStatus = 'above';
      } else if (gpa >= gpa25) {
        gpaStatus = 'in_range';
      } else {
        gpaStatus = 'below';
        warnings.push(
          `GPA (${gpa.toFixed(2)}) is below the 25th percentile (${gpa25.toFixed(2)}) for ${uni.short_name}`,
        );
      }
    }

    // 3. Test score check
    let testScoreStatus: GPAStatus = 'unknown';
    if (testScores) {
      if (testScores.sat_total && uni.admission.sat_composite_25th) {
        const sat25 = uni.admission.sat_composite_25th;
        const sat75 = uni.admission.sat_composite_75th;
        if (sat75 && testScores.sat_total >= sat75) {
          testScoreStatus = 'above';
        } else if (testScores.sat_total >= sat25) {
          testScoreStatus = 'in_range';
        } else {
          testScoreStatus = 'below';
          warnings.push(
            `SAT (${testScores.sat_total}) is below the 25th percentile (${sat25}) for ${uni.short_name}`,
          );
        }
      }

      if (
        testScores.act_composite &&
        uni.admission.act_composite_25th &&
        testScoreStatus === 'unknown'
      ) {
        const act25 = uni.admission.act_composite_25th;
        const act75 = uni.admission.act_composite_75th;
        if (act75 && testScores.act_composite >= act75) {
          testScoreStatus = 'above';
        } else if (testScores.act_composite >= act25) {
          testScoreStatus = 'in_range';
        } else {
          testScoreStatus = 'below';
          warnings.push(
            `ACT (${testScores.act_composite}) is below the 25th percentile (${act25}) for ${uni.short_name}`,
          );
        }
      }
    }

    // 4. Determine overall status
    let status: CompatibilityStatus = 'on_track';
    if (missingSubjects.length > 0) {
      // Check if missing subjects can still be completed (planned courses might fill gaps)
      const unfillable = missingSubjects.some((m) => {
        // If they're a senior and still short, it's a hard requirement miss
        return currentGrade >= 12 && m.have < m.need;
      });
      status = unfillable ? 'missing_requirements' : 'at_risk';
    }
    if (gpaStatus === 'below') {
      status = status === 'missing_requirements' ? 'missing_requirements' : 'at_risk';
    }

    return {
      universityId: uni.university_id,
      shortName: uni.short_name,
      status,
      missingSubjects,
      gpaStatus,
      gpaValue: gpa,
      gpaScale: scale,
      gpa25th: gpa25,
      gpa75th: gpa75,
      testScoreStatus,
      warnings,
    };
  });
}
