/**
 * Florida Bright Futures Scholarship Calculator.
 * Determines eligibility for FAS, FMS, or GSV based on student profile.
 *
 * Requirements (2025-2026):
 * FAS: Weighted GPA 3.5+, SAT 1330+ or ACT 29+, 100 service hours
 * FMS: Weighted GPA 3.0+, SAT 1210+ or ACT 25+, 75 service hours
 */

export interface BrightFuturesInput {
  gpaWeighted: number;
  satTotal?: number;
  actComposite?: number;
  serviceHours: number;
}

export type BrightFuturesTier = 'FAS' | 'FMS' | null;

export interface BrightFuturesResult {
  tier: BrightFuturesTier;
  tierName: string | null;
  coveragePercent: number;
  semesterBookStipend: number;
  gpaMet: { fas: boolean; fms: boolean };
  testMet: { fas: boolean; fms: boolean };
  hoursMet: { fas: boolean; fms: boolean };
  missingForFas: string[];
  missingForFms: string[];
}

const FAS_REQUIREMENTS = {
  gpa: 3.5,
  sat: 1330,
  act: 29,
  serviceHours: 100,
};

const FMS_REQUIREMENTS = {
  gpa: 3.0,
  sat: 1210,
  act: 25,
  serviceHours: 75,
};

export function calculateBrightFutures(input: BrightFuturesInput): BrightFuturesResult {
  const { gpaWeighted, satTotal, actComposite, serviceHours } = input;

  // Check GPA requirements
  const gpaMetFas = gpaWeighted >= FAS_REQUIREMENTS.gpa;
  const gpaMetFms = gpaWeighted >= FMS_REQUIREMENTS.gpa;

  // Check test score requirements (student can meet either SAT or ACT)
  const testMetFas =
    (satTotal !== undefined && satTotal >= FAS_REQUIREMENTS.sat) ||
    (actComposite !== undefined && actComposite >= FAS_REQUIREMENTS.act);
  const testMetFms =
    (satTotal !== undefined && satTotal >= FMS_REQUIREMENTS.sat) ||
    (actComposite !== undefined && actComposite >= FMS_REQUIREMENTS.act);

  // Check service hours
  const hoursMetFas = serviceHours >= FAS_REQUIREMENTS.serviceHours;
  const hoursMetFms = serviceHours >= FMS_REQUIREMENTS.serviceHours;

  // Determine missing items
  const missingForFas: string[] = [];
  if (!gpaMetFas)
    missingForFas.push(`GPA needs ${FAS_REQUIREMENTS.gpa}+ (current: ${gpaWeighted.toFixed(2)})`);
  if (!testMetFas) {
    if (satTotal !== undefined) {
      missingForFas.push(`SAT needs ${FAS_REQUIREMENTS.sat}+ (current: ${satTotal})`);
    } else if (actComposite !== undefined) {
      missingForFas.push(`ACT needs ${FAS_REQUIREMENTS.act}+ (current: ${actComposite})`);
    } else {
      missingForFas.push(`SAT ${FAS_REQUIREMENTS.sat}+ or ACT ${FAS_REQUIREMENTS.act}+ required`);
    }
  }
  if (!hoursMetFas)
    missingForFas.push(`Service hours: ${serviceHours}/${FAS_REQUIREMENTS.serviceHours}`);

  const missingForFms: string[] = [];
  if (!gpaMetFms)
    missingForFms.push(`GPA needs ${FMS_REQUIREMENTS.gpa}+ (current: ${gpaWeighted.toFixed(2)})`);
  if (!testMetFms) {
    if (satTotal !== undefined) {
      missingForFms.push(`SAT needs ${FMS_REQUIREMENTS.sat}+ (current: ${satTotal})`);
    } else if (actComposite !== undefined) {
      missingForFms.push(`ACT needs ${FMS_REQUIREMENTS.act}+ (current: ${actComposite})`);
    } else {
      missingForFms.push(`SAT ${FMS_REQUIREMENTS.sat}+ or ACT ${FMS_REQUIREMENTS.act}+ required`);
    }
  }
  if (!hoursMetFms)
    missingForFms.push(`Service hours: ${serviceHours}/${FMS_REQUIREMENTS.serviceHours}`);

  // Determine tier
  let tier: BrightFuturesTier = null;
  let tierName: string | null = null;
  let coveragePercent = 0;
  let semesterBookStipend = 0;

  if (gpaMetFas && testMetFas && hoursMetFas) {
    tier = 'FAS';
    tierName = 'Florida Academic Scholars';
    coveragePercent = 100;
    semesterBookStipend = 300;
  } else if (gpaMetFms && testMetFms && hoursMetFms) {
    tier = 'FMS';
    tierName = 'Florida Medallion Scholars';
    coveragePercent = 75;
    semesterBookStipend = 0;
  }

  return {
    tier,
    tierName,
    coveragePercent,
    semesterBookStipend,
    gpaMet: { fas: gpaMetFas, fms: gpaMetFms },
    testMet: { fas: testMetFas, fms: testMetFms },
    hoursMet: { fas: hoursMetFas, fms: hoursMetFms },
    missingForFas,
    missingForFms,
  };
}

/**
 * Estimate annual savings based on Bright Futures tier and university.
 */
export function estimateSavings(
  tier: BrightFuturesTier,
  annualTuition: number,
  bookStipendPerSemester: number = 0,
): { annualSavings: number; fourYearSavings: number } {
  if (!tier) return { annualSavings: 0, fourYearSavings: 0 };

  const coveragePercent = tier === 'FAS' ? 100 : 75;
  const tuitionCovered = annualTuition * (coveragePercent / 100);
  const annualBookStipend = bookStipendPerSemester * 2;
  const annualSavings = tuitionCovered + annualBookStipend;

  return {
    annualSavings: Math.round(annualSavings),
    fourYearSavings: Math.round(annualSavings * 4),
  };
}
