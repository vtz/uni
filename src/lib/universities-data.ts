import rawData from '@/data/florida-universities.json';

export interface EssayPrompt {
  id: string;
  type: string;
  word_limit?: number;
  prompt: string;
  tips?: string[];
  when_to_use?: string;
  notes?: string;
  values_to_demonstrate?: string[];
  structure?: Record<string, string>;
  valid_community_types?: string[];
  the_3_Es?: Record<string, string>;
  common_mistakes?: string[];
}

export interface University {
  university_id: string;
  name: string;
  short_name: string;
  type: string;
  state: string;
  city: string;
  website_main: string;
  website_admissions: string;
  fl_sus_member: boolean;
  accepts_bright_futures: boolean;
  admission: {
    acceptance_rate_overall: number;
    acceptance_rate_early_action?: number;
    total_applicants?: number;
    total_admitted?: number;
    total_enrolled?: number;
    gpa_admitted_25th?: number;
    gpa_admitted_75th?: number;
    gpa_scale?: string;
    sat_policy?: string;
    sat_composite_25th?: number;
    sat_composite_75th?: number;
    act_policy?: string;
    act_composite_25th?: number;
    act_composite_75th?: number;
    superscoring_sat?: boolean;
    superscoring_act?: boolean;
    accepts_clt?: boolean;
  };
  deadlines: {
    early_action_deadline?: string;
    early_action_notification?: string;
    early_decision_1_deadline?: string;
    early_decision_1_notification?: string;
    early_decision_2_deadline?: string;
    early_decision_2_notification?: string;
    regular_decision_deadline?: string | null;
    regular_decision_notification?: string;
    rolling_deadline?: string;
    priority_deadline?: string;
    commitment_deadline?: string;
    notes?: string;
    admission_type?: string;
  };
  costs: {
    tuition_in_state?: number;
    tuition_out_of_state?: number;
    tuition?: number;
    total_cost_of_attendance_in_state?: number;
    room_and_board?: number | string;
    application_fee: number;
    application_fee_waived_if_early?: boolean;
    notes?: string;
  };
  requirements?: {
    required_years_english?: number;
    required_years_math?: number;
    required_years_science?: number;
    required_years_social_studies?: number;
    required_years_foreign_language?: number;
  };
  honors_program?: boolean;
  honors_program_name?: string;
  notes?: string;
  application: {
    platforms: string[];
    letters_of_recommendation: string | { required: boolean; counselor: number; teacher: number };
    demonstrated_interest_tracked: boolean;
    essays: {
      required_count: number;
      optional_count: number;
      prompts?: EssayPrompt[];
      notes?: string;
      honors_essay?: { word_limit: number; prompt: string };
      innovation_academy_essay?: { word_limit_min: number; word_limit_max: number; prompt: string };
      special_programs?: Array<{
        name: string;
        deadline?: string;
        requires_additional_essay?: boolean;
        requires_separate_application?: boolean;
        notes?: string;
        may_require_essay?: boolean;
      }>;
    };
    values: string[];
    context?: string;
    notes?: string;
    scholarship_deadlines?: Record<string, string>;
  };
  data_sources?: string[];
  css_profile_required?: boolean;
  demonstrated_interest_tracked?: boolean;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const data = rawData as any;

export const universities: University[] = data.universities;
export const brightFutures = data.bright_futures;
export const metadata = data.metadata;

export function getUniversityBySlug(slug: string): University | undefined {
  return universities.find((u) => u.university_id === slug);
}

export function getAllSlugs(): string[] {
  return universities.map((u) => u.university_id);
}

// Formatting helpers
export function formatPlatform(platform: string): string {
  const map: Record<string, string> = {
    common_app: 'Common App',
    coalition: 'Coalition App',
    fsu_direct: 'FSU App',
    ucf_direct: 'UCF App',
    usf_direct: 'USF App',
    famu_direct: 'FAMU App',
    unf_direct: 'UNF App',
    uwf_direct: 'UWF App',
    fgcu_direct: 'FGCU App',
    ncf_direct: 'New College App',
  };
  return map[platform] ?? platform;
}

export function formatValue(value: string): string {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatEssayType(type: string): string {
  const map: Record<string, string> = {
    required: 'Required',
    optional: 'Optional',
    optional_but_recommended: 'Optional (Recommended)',
  };
  return map[type] ?? type;
}
