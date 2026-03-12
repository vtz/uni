import type { CourseData, CourseType } from '@/lib/validators/onboarding';
import type { University } from '@/lib/universities-data';
import type { ApplicationStatus, EssayStatus, TaskStatus } from '@/lib/db/types';
import { checkRequirements, type GPAStatus } from './university-requirements';
import { calculateBrightFutures } from './bright-futures';
import { calculateGPA } from './gpa';

// ---------------------------------------------------------------------------
// Input types
// ---------------------------------------------------------------------------

export interface ReadinessStudentData {
  gpa_weighted: number | null;
  gpa_unweighted: number | null;
  sat_total: number | null;
  act_composite: number | null;
  graduation_year: number | null;
  service_hours: number;
  extracurriculars: ReadinessExtracurricular[];
  honors_awards: ReadinessHonorAward[];
  work_experience: unknown[];
}

export interface ReadinessExtracurricular {
  activity: string;
  role: string;
  years: number;
  hours_per_week: number;
}

export interface ReadinessHonorAward {
  name: string;
  level: string;
  year: number;
}

export interface ReadinessCollegeListEntry {
  category: string;
  application_status: ApplicationStatus;
}

export interface ReadinessEssay {
  status: EssayStatus;
}

export interface ReadinessTask {
  status: TaskStatus;
}

export interface ReadinessFinancialAid {
  status: string;
}

export interface ReadinessFamilyData {
  household_income_range: string | null;
  fafsa_efc: string | null;
}

export interface ReadinessInput {
  student: ReadinessStudentData;
  courses: CourseData[];
  collegeList: ReadinessCollegeListEntry[];
  universities: University[];
  essays: ReadinessEssay[];
  tasks: ReadinessTask[];
  financialAid: ReadinessFinancialAid[];
  family: ReadinessFamilyData | null;
}

// ---------------------------------------------------------------------------
// Output types
// ---------------------------------------------------------------------------

export interface SubScore {
  score: number;
  max: number;
  label: string;
}

export interface PillarScore {
  score: number;
  maxScore: number;
  breakdown: Record<string, SubScore>;
}

export interface ReadinessResult {
  overall: number;
  academic: PillarScore;
  activities: PillarScore;
  progress: PillarScore;
  financial: PillarScore;
  tips: string[];
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function gpaStatusToScore(status: GPAStatus, max: number): number {
  switch (status) {
    case 'above':
      return max;
    case 'in_range':
      return Math.round(max * 0.6);
    case 'below':
      return Math.round(max * 0.2);
    default:
      return 0;
  }
}

const ADVANCED_COURSE_TYPES: Set<CourseType> = new Set(['ap', 'ib', 'aice', 'dual_enrollment']);

const LEADERSHIP_KEYWORDS = [
  'president',
  'captain',
  'founder',
  'leader',
  'chair',
  'head',
  'director',
  'editor',
  'manager',
  'officer',
  'vp',
  'vice president',
  'co-founder',
];

const HONOR_LEVEL_POINTS: Record<string, number> = {
  international: 6,
  national: 5,
  state: 4,
  regional: 3,
  school: 1,
};

// ---------------------------------------------------------------------------
// Pillar calculators
// ---------------------------------------------------------------------------

function calculateAcademicPillar(input: ReadinessInput): PillarScore {
  const { student, courses, universities } = input;

  // GPA competitiveness (0-10)
  let gpaScore = 0;
  if (universities.length > 0 && courses.length > 0 && student.graduation_year) {
    const compat = checkRequirements(courses, student.graduation_year, universities, {
      sat_total: student.sat_total ?? undefined,
      act_composite: student.act_composite ?? undefined,
    });
    if (compat.length > 0) {
      const total = compat.reduce((sum, c) => sum + gpaStatusToScore(c.gpaStatus, 10), 0);
      gpaScore = Math.round(total / compat.length);
    }
  } else if ((student.gpa_weighted ?? 0) >= 3.5) {
    gpaScore = 7;
  } else if ((student.gpa_weighted ?? 0) >= 3.0) {
    gpaScore = 5;
  }

  // Test score competitiveness (0-8)
  let testScore = 0;
  if (universities.length > 0 && courses.length > 0 && student.graduation_year) {
    const compat = checkRequirements(courses, student.graduation_year, universities, {
      sat_total: student.sat_total ?? undefined,
      act_composite: student.act_composite ?? undefined,
    });
    const known = compat.filter((c) => c.testScoreStatus !== 'unknown');
    if (known.length > 0) {
      const total = known.reduce((sum, c) => sum + gpaStatusToScore(c.testScoreStatus, 8), 0);
      testScore = Math.round(total / known.length);
    }
  } else if (student.sat_total || student.act_composite) {
    testScore = 4;
  }

  // Course rigor (0-4)
  const completed = courses.filter((c) => c.year_taken !== 'planned');
  const advancedCount = completed.filter((c) => ADVANCED_COURSE_TYPES.has(c.type)).length;
  const rigorRatio = completed.length > 0 ? advancedCount / completed.length : 0;
  const rigorScore = clamp(Math.round(rigorRatio * 4 * 2), 0, 4);

  // Subject completion (0-3)
  let subjectScore = 0;
  if (universities.length > 0 && courses.length > 0 && student.graduation_year) {
    const compat = checkRequirements(courses, student.graduation_year, universities, {
      sat_total: student.sat_total ?? undefined,
      act_composite: student.act_composite ?? undefined,
    });
    const withReqs = compat.filter((c) => c.missingSubjects !== undefined);
    if (withReqs.length > 0) {
      const fullyMet = withReqs.filter((c) => c.missingSubjects.length === 0).length;
      subjectScore = clamp(Math.round((fullyMet / withReqs.length) * 3), 0, 3);
    }
  } else if (courses.length > 0) {
    subjectScore = 1;
  }

  const score = gpaScore + testScore + rigorScore + subjectScore;

  return {
    score: clamp(score, 0, 25),
    maxScore: 25,
    breakdown: {
      gpa: { score: gpaScore, max: 10, label: 'GPA Competitiveness' },
      testScores: { score: testScore, max: 8, label: 'Test Scores' },
      courseRigor: { score: rigorScore, max: 4, label: 'Course Rigor' },
      subjectCompletion: {
        score: subjectScore,
        max: 3,
        label: 'Subject Completion',
      },
    },
  };
}

function calculateActivitiesPillar(input: ReadinessInput): PillarScore {
  const { student } = input;
  const ecs = student.extracurriculars ?? [];
  const awards = student.honors_awards ?? [];

  // Breadth (0-8): diversity and count of activities
  const breadthScore = clamp(Math.round((Math.min(ecs.length, 6) / 6) * 8), 0, 8);

  // Leadership and depth (0-7)
  const leaderCount = ecs.filter((ec) => {
    const roleLower = (ec.role ?? '').toLowerCase();
    return LEADERSHIP_KEYWORDS.some((kw) => roleLower.includes(kw));
  }).length;
  const deepCount = ecs.filter((ec) => ec.years >= 3).length;
  const leadershipScore = clamp(
    Math.round(((leaderCount + deepCount) / Math.max(ecs.length * 2, 1)) * 7 * 2),
    0,
    7,
  );

  // Honors/awards (0-6)
  let awardPoints = 0;
  for (const award of awards) {
    awardPoints += HONOR_LEVEL_POINTS[award.level] ?? 1;
  }
  const awardScore = clamp(Math.min(awardPoints, 6), 0, 6);

  // Service hours (0-4)
  const hours = student.service_hours ?? 0;
  const serviceScore = clamp(Math.round((Math.min(hours, 100) / 100) * 4), 0, 4);

  const score = breadthScore + leadershipScore + awardScore + serviceScore;

  return {
    score: clamp(score, 0, 25),
    maxScore: 25,
    breakdown: {
      breadth: {
        score: breadthScore,
        max: 8,
        label: 'Extracurricular Breadth',
      },
      leadership: {
        score: leadershipScore,
        max: 7,
        label: 'Leadership & Depth',
      },
      awards: { score: awardScore, max: 6, label: 'Honors & Awards' },
      service: { score: serviceScore, max: 4, label: 'Service Hours' },
    },
  };
}

function calculateProgressPillar(input: ReadinessInput): PillarScore {
  const { collegeList, essays, tasks } = input;

  // College list balance (0-6)
  let listScore = 0;
  if (collegeList.length > 0) {
    const safetyCount = collegeList.filter((c) => c.category === 'safety').length;
    const targetCount = collegeList.filter((c) => c.category === 'target').length;
    const reachCount = collegeList.filter((c) => c.category === 'reach').length;
    const hasBalance = safetyCount >= 1 && targetCount >= 2 && reachCount >= 1;
    const sizeBonus = collegeList.length >= 5 ? 2 : collegeList.length >= 3 ? 1 : 0;

    if (hasBalance) {
      listScore = 4 + sizeBonus;
    } else {
      const categoryCount = [safetyCount, targetCount, reachCount].filter((n) => n > 0).length;
      listScore = categoryCount + (sizeBonus > 0 ? 1 : 0);
    }
  }
  listScore = clamp(listScore, 0, 6);

  // Essay completion (0-10)
  let essayScore = 0;
  if (essays.length > 0) {
    const doneCount = essays.filter((e) => e.status === 'final' || e.status === 'review').length;
    essayScore = clamp(Math.round((doneCount / essays.length) * 10), 0, 10);
  }

  // Task completion (0-5)
  let taskScore = 0;
  if (tasks.length > 0) {
    const doneCount = tasks.filter((t) => t.status === 'completed').length;
    taskScore = clamp(Math.round((doneCount / tasks.length) * 5), 0, 5);
  }

  // Applications submitted (0-4)
  const SUBMITTED_STATUSES: Set<ApplicationStatus> = new Set([
    'submitted',
    'interview_scheduled',
    'decision_pending',
    'accepted',
    'waitlisted',
    'denied',
    'enrolled',
  ]);
  let appScore = 0;
  if (collegeList.length > 0) {
    const submittedCount = collegeList.filter((c) =>
      SUBMITTED_STATUSES.has(c.application_status),
    ).length;
    appScore = clamp(Math.round((submittedCount / collegeList.length) * 4), 0, 4);
  }

  const score = listScore + essayScore + taskScore + appScore;

  return {
    score: clamp(score, 0, 25),
    maxScore: 25,
    breakdown: {
      collegeList: { score: listScore, max: 6, label: 'College List Balance' },
      essays: { score: essayScore, max: 10, label: 'Essay Completion' },
      tasks: { score: taskScore, max: 5, label: 'Task Completion' },
      applications: {
        score: appScore,
        max: 4,
        label: 'Applications Submitted',
      },
    },
  };
}

function calculateFinancialPillar(input: ReadinessInput): PillarScore {
  const { student, financialAid, family } = input;

  // Financial info documented (0-6)
  let infoScore = 0;
  if (family?.household_income_range) infoScore += 3;
  if (family?.fafsa_efc) infoScore += 3;
  infoScore = clamp(infoScore, 0, 6);

  // Bright Futures eligibility (0-8)
  let bfScore = 0;
  const bfResult = calculateBrightFutures({
    gpaWeighted: student.gpa_weighted ?? 0,
    satTotal: student.sat_total ?? undefined,
    actComposite: student.act_composite ?? undefined,
    serviceHours: student.service_hours ?? 0,
  });
  if (bfResult.tier === 'FAS') {
    bfScore = 8;
  } else if (bfResult.tier === 'FMS') {
    bfScore = 5;
  } else {
    const metCount =
      (bfResult.gpaMet.fms ? 1 : 0) +
      (bfResult.testMet.fms ? 1 : 0) +
      (bfResult.hoursMet.fms ? 1 : 0);
    if (metCount >= 2) bfScore = 2;
  }

  // Scholarships researched (0-6)
  const researchedScore = clamp(Math.min(financialAid.length, 6), 0, 6);

  // Aid applications submitted (0-5)
  let aidAppScore = 0;
  if (financialAid.length > 0) {
    const appliedCount = financialAid.filter(
      (a) => a.status === 'applied' || a.status === 'awarded',
    ).length;
    aidAppScore = clamp(Math.round((appliedCount / financialAid.length) * 5), 0, 5);
  }

  const score = infoScore + bfScore + researchedScore + aidAppScore;

  return {
    score: clamp(score, 0, 25),
    maxScore: 25,
    breakdown: {
      financialInfo: {
        score: infoScore,
        max: 6,
        label: 'Financial Info Documented',
      },
      brightFutures: {
        score: bfScore,
        max: 8,
        label: 'Bright Futures Eligibility',
      },
      scholarships: {
        score: researchedScore,
        max: 6,
        label: 'Scholarships Researched',
      },
      aidApplications: {
        score: aidAppScore,
        max: 5,
        label: 'Aid Applications Submitted',
      },
    },
  };
}

// ---------------------------------------------------------------------------
// Tips generator
// ---------------------------------------------------------------------------

function sub(pillar: PillarScore, key: string): SubScore {
  return pillar.breakdown[key] ?? { score: 0, max: 0, label: '' };
}

function generateTips(result: Omit<ReadinessResult, 'tips'>): string[] {
  const tips: { priority: number; text: string }[] = [];

  const { academic, activities, progress, financial } = result;

  // Academic tips
  const gpa = sub(academic, 'gpa');
  if (gpa.score < gpa.max * 0.5) {
    tips.push({
      priority: 1,
      text: 'Your GPA is below the midrange for your target schools. Consider adjusting your college list or focusing on grade improvement.',
    });
  }
  if (sub(academic, 'testScores').score === 0) {
    tips.push({
      priority: 2,
      text: 'Register for the SAT or ACT to strengthen your academic profile.',
    });
  }
  if (sub(academic, 'courseRigor').score <= 1) {
    tips.push({
      priority: 5,
      text: 'Adding AP, IB, or Dual Enrollment courses will demonstrate academic rigor to admissions officers.',
    });
  }

  // Activities tips
  if (sub(activities, 'breadth').score < 4) {
    tips.push({
      priority: 4,
      text: 'Join more extracurricular activities to show breadth of interests. Aim for at least 4-6 activities.',
    });
  }
  if (sub(activities, 'leadership').score < 3) {
    tips.push({
      priority: 5,
      text: 'Seek leadership positions in your current activities to demonstrate initiative and responsibility.',
    });
  }
  if (sub(activities, 'service').score < 3) {
    tips.push({
      priority: 3,
      text: 'Log more community service hours. You need 100 hours for Bright Futures FAS eligibility.',
    });
  }

  // Progress tips
  if (sub(progress, 'collegeList').score < 3) {
    tips.push({
      priority: 1,
      text: 'Build a balanced college list with safety, target, and reach schools.',
    });
  }
  const essays = sub(progress, 'essays');
  if (essays.score < 5 && essays.max > 0) {
    tips.push({
      priority: 2,
      text: 'Focus on completing your essay drafts. Move them to review or final status.',
    });
  }

  // Financial tips
  if (sub(financial, 'financialInfo').score < 3) {
    tips.push({
      priority: 3,
      text: 'Complete your financial profile — add household income range and FAFSA EFC to unlock better aid guidance.',
    });
  }
  if (sub(financial, 'scholarships').score === 0) {
    tips.push({
      priority: 4,
      text: 'Start researching scholarships. Add at least a few to your financial aid tracker.',
    });
  }

  tips.sort((a, b) => a.priority - b.priority);
  return tips.slice(0, 3).map((t) => t.text);
}

// ---------------------------------------------------------------------------
// Main calculator
// ---------------------------------------------------------------------------

export function calculateReadinessIndex(input: ReadinessInput): ReadinessResult {
  const academic = calculateAcademicPillar(input);
  const activities = calculateActivitiesPillar(input);
  const progress = calculateProgressPillar(input);
  const financial = calculateFinancialPillar(input);

  const overall = academic.score + activities.score + progress.score + financial.score;

  const partial = { overall, academic, activities, progress, financial };
  const tips = generateTips(partial);

  return { ...partial, tips };
}
