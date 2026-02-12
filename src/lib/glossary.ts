export interface GlossaryTerm {
  term: string;
  abbreviation?: string;
  definition: string;
  category: string;
  relatedTerms?: string[];
}

/**
 * Glossary data - parsed from the admissions glossary.
 * In production, this would be loaded from the database/RAG.
 */
export const glossaryTerms: GlossaryTerm[] = [
  {
    term: 'Early Action',
    abbreviation: 'EA',
    definition:
      'A non-binding early application deadline, typically November 1. Students receive decisions earlier (usually by mid-December) but are not required to attend if accepted.',
    category: 'Application Types',
    relatedTerms: ['Early Decision', 'Regular Decision'],
  },
  {
    term: 'Early Decision',
    abbreviation: 'ED',
    definition:
      'A binding early application deadline. If accepted, the student must attend and withdraw all other applications. Shows strong demonstrated interest.',
    category: 'Application Types',
    relatedTerms: ['Early Action', 'LOCI'],
  },
  {
    term: 'Regular Decision',
    abbreviation: 'RD',
    definition:
      'The standard application deadline, typically January 1-15. Decisions are released in March-April.',
    category: 'Application Types',
    relatedTerms: ['Early Action', 'Rolling Admission'],
  },
  {
    term: 'Rolling Admission',
    definition:
      'Applications are reviewed as they are received, with no fixed deadline. Earlier applicants may have an advantage.',
    category: 'Application Types',
  },
  {
    term: 'Common Application',
    abbreviation: 'Common App',
    definition:
      'A standardized application platform accepted by 1,000+ colleges. Allows students to apply to multiple schools with one application.',
    category: 'Application Platforms',
    relatedTerms: ['Coalition Application'],
  },
  {
    term: 'Coalition Application',
    definition:
      'An alternative to Common App, accepted by 150+ colleges. Features a digital locker for saving work over time.',
    category: 'Application Platforms',
  },
  {
    term: 'GPA',
    abbreviation: 'GPA',
    definition:
      'Grade Point Average. Unweighted GPA is on a 4.0 scale; weighted GPA accounts for AP/IB/Honors courses and can exceed 4.0.',
    category: 'Academic Metrics',
  },
  {
    term: 'SAT',
    abbreviation: 'SAT',
    definition:
      'Standardized test scored 400-1600, consisting of Evidence-Based Reading & Writing (200-800) and Math (200-800).',
    category: 'Standardized Tests',
    relatedTerms: ['ACT', 'Test-Optional'],
  },
  {
    term: 'ACT',
    abbreviation: 'ACT',
    definition:
      'Standardized test scored 1-36, consisting of English, Math, Reading, and Science sections. Optional writing section.',
    category: 'Standardized Tests',
    relatedTerms: ['SAT', 'Test-Optional'],
  },
  {
    term: 'Test-Optional',
    definition:
      'Policy where submitting SAT/ACT scores is not required. Many Florida universities adopted this. Students with strong scores should still submit.',
    category: 'Admissions Policies',
  },
  {
    term: 'Bright Futures',
    definition:
      "Florida's merit-based scholarship program. Three tiers: Florida Academic Scholars (FAS - 100% tuition), Florida Medallion Scholars (FMS - 75% tuition), and Gold Seal Vocational (GSV).",
    category: 'Financial Aid',
    relatedTerms: ['FAS', 'FMS', 'FAFSA'],
  },
  {
    term: 'Florida Academic Scholars',
    abbreviation: 'FAS',
    definition:
      'Top tier of Bright Futures. Requires weighted GPA of 3.5+, SAT 1330+ or ACT 29+, and 100 community service hours. Covers 100% of tuition + $300/semester for books.',
    category: 'Financial Aid',
    relatedTerms: ['Bright Futures', 'FMS'],
  },
  {
    term: 'Florida Medallion Scholars',
    abbreviation: 'FMS',
    definition:
      'Second tier of Bright Futures. Requires weighted GPA of 3.0+, SAT 1210+ or ACT 25+, and 75 community service hours. Covers 75% of tuition.',
    category: 'Financial Aid',
    relatedTerms: ['Bright Futures', 'FAS'],
  },
  {
    term: 'FAFSA',
    abbreviation: 'FAFSA',
    definition:
      'Free Application for Federal Student Aid. Required to determine eligibility for federal grants, loans, and work-study. Opens October 1 each year.',
    category: 'Financial Aid',
    relatedTerms: ['EFC', 'Bright Futures'],
  },
  {
    term: 'Expected Family Contribution',
    abbreviation: 'EFC',
    definition:
      'Amount the family is expected to pay based on FAFSA results. Recently renamed to Student Aid Index (SAI).',
    category: 'Financial Aid',
    relatedTerms: ['FAFSA'],
  },
  {
    term: 'Letter of Continued Interest',
    abbreviation: 'LOCI',
    definition:
      'A letter sent to a university after being waitlisted or deferred, expressing continued interest and providing updates on achievements.',
    category: 'Application Strategy',
    relatedTerms: ['Waitlist', 'Demonstrated Interest'],
  },
  {
    term: 'Demonstrated Interest',
    definition:
      'Actions showing genuine interest in a university: campus visits, attending info sessions, communicating with admissions, applying EA/ED. Some schools track this.',
    category: 'Application Strategy',
    relatedTerms: ['LOCI'],
  },
  {
    term: 'Waitlist',
    definition:
      'Neither accepted nor rejected. Students may be offered admission later if spots open up. LOCI is important for waitlisted students.',
    category: 'Admissions Decisions',
    relatedTerms: ['LOCI', 'Demonstrated Interest'],
  },
  {
    term: 'Letter of Recommendation',
    abbreviation: 'LOR',
    definition:
      "A letter from a teacher, counselor, or mentor supporting a student's application. Most selective schools require 1-3 LORs.",
    category: 'Application Components',
  },
  {
    term: 'Supplemental Essays',
    definition:
      'Additional essays required by individual universities beyond the main personal statement. Often ask "Why us?" or about specific interests.',
    category: 'Application Components',
    relatedTerms: ['Personal Statement'],
  },
  {
    term: 'Personal Statement',
    definition:
      'The main essay (typically 650 words on Common App) where students share their story, values, and growth.',
    category: 'Application Components',
    relatedTerms: ['Supplemental Essays'],
  },
  {
    term: 'Holistic Review',
    definition:
      'Admissions process that considers the whole student: academics, extracurriculars, essays, recommendations, background, and character — not just GPA/scores.',
    category: 'Admissions Policies',
  },
  {
    term: 'Safety School',
    definition:
      "A university where the student's academic profile is well above the average admitted student. High probability of acceptance.",
    category: 'College List Strategy',
    relatedTerms: ['Target School', 'Reach School'],
  },
  {
    term: 'Target School',
    definition:
      "A university where the student's profile matches the average admitted student. Reasonable probability of acceptance.",
    category: 'College List Strategy',
    relatedTerms: ['Safety School', 'Reach School'],
  },
  {
    term: 'Reach School',
    definition:
      "A university where the student's profile is below the average admitted student. Lower probability but still possible.",
    category: 'College List Strategy',
    relatedTerms: ['Safety School', 'Target School'],
  },
];

/**
 * Get all unique categories from glossary terms.
 */
export function getGlossaryCategories(): string[] {
  return [...new Set(glossaryTerms.map((t) => t.category))].sort();
}

/**
 * Find a glossary term by name or abbreviation.
 */
export function findGlossaryTerm(query: string): GlossaryTerm | undefined {
  const q = query.toLowerCase();
  return glossaryTerms.find(
    (t) => t.term.toLowerCase() === q || t.abbreviation?.toLowerCase() === q,
  );
}

/**
 * Search glossary terms.
 */
export function searchGlossary(query: string): GlossaryTerm[] {
  const q = query.toLowerCase();
  return glossaryTerms.filter(
    (t) =>
      t.term.toLowerCase().includes(q) ||
      t.abbreviation?.toLowerCase().includes(q) ||
      t.definition.toLowerCase().includes(q),
  );
}
