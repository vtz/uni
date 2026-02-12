'use client';

import { useState, useMemo, useCallback, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormField } from './form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useOnboarding } from './onboarding-context';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  Plus,
  Trash2,
  Upload,
  FileText,
  Keyboard,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  type CourseData,
  type Step3Data,
  courseSubjects,
  courseTypes,
  letterGrades,
  yearsTaken,
} from '@/lib/validators/onboarding';
import { calculateGPA, countSubjectYears } from '@/lib/calculators/gpa';
import {
  checkRequirements,
  type UniversityCompatibility,
} from '@/lib/calculators/university-requirements';
import { universities } from '@/lib/universities-data';
import { cn } from '@/lib/utils';

// ---------- Constants & Labels ----------

const SUBJECT_LABELS: Record<string, string> = {
  english: 'English',
  math: 'Math',
  science: 'Science',
  social_studies: 'Social Studies',
  foreign_language: 'Foreign Language',
  elective: 'Elective',
};

const TYPE_LABELS: Record<string, string> = {
  regular: 'Regular',
  honors: 'Honors',
  ap: 'AP',
  ib: 'IB',
  aice: 'AICE',
  dual_enrollment: 'Dual Enrollment',
};

const YEAR_LABELS: Record<string, string> = {
  '9': '9th Grade',
  '10': '10th Grade',
  '11': '11th Grade',
  '12': '12th Grade',
  planned: 'Planned',
};

// Validation for test scores (the non-course fields)
const testScoresSchema = z.object({
  class_rank: z
    .union([z.number().int().positive(), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
  class_size: z
    .union([z.number().int().positive(), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
  sat_total: z
    .union([z.number().int().min(400).max(1600), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
  sat_reading: z
    .union([z.number().int().min(200).max(800), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
  sat_math: z
    .union([z.number().int().min(200).max(800), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
  act_composite: z
    .union([z.number().int().min(1).max(36), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
  toefl_score: z
    .union([z.number().int().min(0).max(120), z.nan()])
    .optional()
    .transform((v) => (Number.isNaN(v) ? undefined : v)),
});

// ---------- Default empty course ----------

function newEmptyCourse(): CourseData {
  return {
    name: '',
    subject: 'elective',
    type: 'regular',
    grade: 'A',
    credits: 1.0,
    year_taken: '9',
  };
}

// ---------- Import mode tabs ----------

type ImportTab = 'upload' | 'paste' | 'manual';

// ---------- Main Component ----------

export function Step3Academic() {
  const { data, updateStep, isSaving, setIsSaving } = useOnboarding();
  const router = useRouter();

  // Course list state
  const existingCourses = (data.step3 as Partial<Step3Data>)?.courses ?? [];
  const [courses, setCourses] = useState<CourseData[]>(existingCourses);

  // Import mode
  const [importTab, setImportTab] = useState<ImportTab>(
    existingCourses.length > 0 ? 'manual' : 'upload',
  );
  const [isParsing, setIsParsing] = useState(false);
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parsedCount, setParsedCount] = useState<number | null>(null);
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compatibility matrix expand state
  const [expandedUni, setExpandedUni] = useState<string | null>(null);

  // Test scores form
  const existingStep3 = data.step3 as Partial<Step3Data>;
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(testScoresSchema),
    defaultValues: {
      class_rank: existingStep3.class_rank,
      class_size: existingStep3.class_size,
      sat_total: existingStep3.sat_total,
      sat_reading: existingStep3.sat_reading,
      sat_math: existingStep3.sat_math,
      act_composite: existingStep3.act_composite,
      toefl_score: existingStep3.toefl_score,
    },
  });

  const watchedScores = watch();

  // ---------- Computed values ----------

  const gpaResult = useMemo(() => calculateGPA(courses), [courses]);
  const subjectYears = useMemo(() => countSubjectYears(courses), [courses]);

  const graduationYear = (data.step2 as { graduation_year?: number })?.graduation_year ?? 2026;

  const compatibilityResults = useMemo(
    () =>
      checkRequirements(courses, graduationYear, universities, {
        sat_total: watchedScores.sat_total ?? undefined,
        act_composite: watchedScores.act_composite ?? undefined,
      }),
    [courses, graduationYear, watchedScores.sat_total, watchedScores.act_composite],
  );

  // ---------- Course CRUD ----------

  const addCourse = useCallback(() => {
    setCourses((prev) => [...prev, newEmptyCourse()]);
  }, []);

  const removeCourse = useCallback((index: number) => {
    setCourses((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateCourse = useCallback(
    (index: number, field: keyof CourseData, value: string | number) => {
      setCourses((prev) =>
        prev.map((c, i) => {
          if (i !== index) return c;
          if (field === 'credits') {
            return { ...c, [field]: Number(value) };
          }
          return { ...c, [field]: value };
        }),
      );
    },
    [],
  );

  // ---------- Transcript parsing ----------

  const parseTranscript = useCallback(async (formData: FormData) => {
    setIsParsing(true);
    setParseError(null);
    setParseWarnings([]);
    setParsedCount(null);

    try {
      const res = await fetch('/api/parse-transcript', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || 'Failed to parse transcript');
      }

      const result = await res.json();
      const parsedCourses: CourseData[] = result.courses ?? [];

      if (parsedCourses.length === 0) {
        setParseError(
          'No courses were found. Please check the input and try again, or enter courses manually.',
        );
        return;
      }

      setCourses((prev) => [...prev, ...parsedCourses]);
      setParsedCount(parsedCourses.length);
      setParseWarnings(result.warnings ?? []);
      setImportTab('manual');
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Unknown error occurred');
    } finally {
      setIsParsing(false);
    }
  }, []);

  const handleFileUpload = useCallback(
    async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      await parseTranscript(formData);
    },
    [parseTranscript],
  );

  const handlePasteSubmit = useCallback(async () => {
    if (!pasteText.trim()) return;
    const formData = new FormData();
    formData.append('text', pasteText);
    await parseTranscript(formData);
  }, [pasteText, parseTranscript]);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFileUpload(file);
    },
    [handleFileUpload],
  );

  // ---------- Form submission ----------

  const onSubmit = async (testValues: Record<string, unknown>) => {
    setIsSaving(true);

    const step3Data: Step3Data = {
      courses,
      class_rank: testValues.class_rank as number | undefined,
      class_size: testValues.class_size as number | undefined,
      sat_total: testValues.sat_total as number | undefined,
      sat_reading: testValues.sat_reading as number | undefined,
      sat_math: testValues.sat_math as number | undefined,
      act_composite: testValues.act_composite as number | undefined,
      toefl_score: testValues.toefl_score as number | undefined,
    };

    updateStep('step3', step3Data);
    setIsSaving(false);
    router.push('/onboarding/step/4');
  };

  // ---------- Render ----------

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">Academic Profile</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your courses to calculate your weighted GPA and check university requirements. You
          can upload a transcript, paste text, or enter courses manually.
        </p>
      </div>

      {/* ===== Section A: Course Import ===== */}
      <div className="space-y-4">
        <div className="flex gap-1 rounded-lg border bg-muted/50 p-1">
          {[
            { id: 'upload' as ImportTab, label: 'Upload Transcript', icon: Upload },
            { id: 'paste' as ImportTab, label: 'Paste Text', icon: FileText },
            { id: 'manual' as ImportTab, label: 'Enter Manually', icon: Keyboard },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setImportTab(tab.id)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                importTab === tab.id
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <tab.icon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Upload Tab */}
        {importTab === 'upload' && (
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-8 transition-colors',
              isParsing
                ? 'border-primary/50 bg-primary/5'
                : 'border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50',
            )}
          >
            {isParsing ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm font-medium">Parsing transcript...</p>
                <p className="text-xs text-muted-foreground">This may take a moment</p>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground" />
                <div className="text-center">
                  <p className="text-sm font-medium">
                    Drop your transcript here or click to browse
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Supports PDF, JPG, PNG, WEBP (max 10MB)
                  </p>
                </div>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />
          </div>
        )}

        {/* Paste Tab */}
        {importTab === 'paste' && (
          <div className="space-y-3">
            <Textarea
              placeholder="Paste your transcript text here (from Skyward, Focus, PowerSchool, or any student portal)..."
              className="min-h-[150px] font-mono text-xs"
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
            />
            <button
              type="button"
              onClick={handlePasteSubmit}
              disabled={isParsing || !pasteText.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {isParsing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              Parse Courses
            </button>
          </div>
        )}

        {/* Parse result banner */}
        {parseError && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{parseError}</p>
          </div>
        )}

        {parsedCount !== null && !parseError && (
          <div className="flex items-start gap-2 rounded-lg border border-green-500/50 bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950/30 dark:text-green-400">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Found {parsedCount} courses</p>
              <p className="mt-0.5 text-xs opacity-75">
                Please review and correct any errors before continuing.
              </p>
            </div>
          </div>
        )}

        {parseWarnings.length > 0 && (
          <div className="flex items-start gap-2 rounded-lg border border-yellow-500/50 bg-yellow-50 p-3 text-sm text-yellow-700 dark:bg-yellow-950/30 dark:text-yellow-400">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium">Parser warnings:</p>
              <ul className="mt-1 list-inside list-disc text-xs">
                {parseWarnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* ===== Section B: Course List ===== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Courses</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {courses.length === 0
                ? 'Add your high school courses to calculate GPA.'
                : `${courses.length} course${courses.length !== 1 ? 's' : ''} entered`}
            </p>
          </div>
          <button
            type="button"
            onClick={addCourse}
            className="inline-flex items-center gap-1 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors hover:bg-accent"
          >
            <Plus className="h-3 w-3" /> Add Course
          </button>
        </div>

        {/* Subject year badges */}
        <div className="flex flex-wrap gap-2">
          {(['english', 'math', 'science', 'social_studies', 'foreign_language'] as const).map(
            (subject) => {
              const data = subjectYears[subject];
              // Default requirements: 4 English, 4 Math, 3 Science, 3 Social Studies, 2 Foreign Language
              const defaultNeed: Record<string, number> = {
                english: 4,
                math: 4,
                science: 3,
                social_studies: 3,
                foreign_language: 2,
              };
              const need = defaultNeed[subject] ?? 0;
              const have = Math.round(data.total * 10) / 10;
              const isMet = have >= need;

              return (
                <span
                  key={subject}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium',
                    isMet
                      ? 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-400'
                      : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-400',
                  )}
                >
                  {SUBJECT_LABELS[subject]}: {have}/{need}
                  {isMet ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                </span>
              );
            },
          )}
        </div>

        {/* Course table */}
        {courses.length > 0 && (
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-3 py-2 text-left font-medium">Course Name</th>
                  <th className="px-3 py-2 text-left font-medium">Subject</th>
                  <th className="px-3 py-2 text-left font-medium">Type</th>
                  <th className="px-3 py-2 text-left font-medium">Grade</th>
                  <th className="px-2 py-2 text-left font-medium">Cr.</th>
                  <th className="px-3 py-2 text-left font-medium">Year</th>
                  <th className="w-10 px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course, index) => (
                  <tr key={index} className="border-b last:border-b-0 hover:bg-accent/30">
                    <td className="px-2 py-1.5">
                      <Input
                        value={course.name}
                        onChange={(e) => updateCourse(index, 'name', e.target.value)}
                        placeholder="e.g. AP Calculus BC"
                        className="h-8 text-sm"
                      />
                    </td>
                    <td className="px-2 py-1.5">
                      <Select
                        value={course.subject}
                        onChange={(e) => updateCourse(index, 'subject', e.target.value)}
                        className="h-8 text-sm"
                      >
                        {courseSubjects.map((s) => (
                          <option key={s} value={s}>
                            {SUBJECT_LABELS[s]}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-2 py-1.5">
                      <Select
                        value={course.type}
                        onChange={(e) => updateCourse(index, 'type', e.target.value)}
                        className="h-8 text-sm"
                      >
                        {courseTypes.map((t) => (
                          <option key={t} value={t}>
                            {TYPE_LABELS[t]}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-2 py-1.5">
                      <Select
                        value={course.grade}
                        onChange={(e) => updateCourse(index, 'grade', e.target.value)}
                        className="h-8 w-16 text-sm"
                      >
                        {letterGrades.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-1 py-1.5">
                      <Select
                        value={String(course.credits)}
                        onChange={(e) => updateCourse(index, 'credits', e.target.value)}
                        className="h-8 w-16 text-sm"
                      >
                        <option value="0.5">0.5</option>
                        <option value="1">1.0</option>
                      </Select>
                    </td>
                    <td className="px-2 py-1.5">
                      <Select
                        value={course.year_taken}
                        onChange={(e) => updateCourse(index, 'year_taken', e.target.value)}
                        className="h-8 text-sm"
                      >
                        {yearsTaken.map((y) => (
                          <option key={y} value={y}>
                            {YEAR_LABELS[y]}
                          </option>
                        ))}
                      </Select>
                    </td>
                    <td className="px-1 py-1.5">
                      <button
                        type="button"
                        onClick={() => removeCourse(index)}
                        className="rounded p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        title="Remove course"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {courses.length === 0 && (
          <div className="flex flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 text-center text-muted-foreground">
            <FileText className="h-8 w-8" />
            <p className="text-sm">No courses yet. Upload a transcript or add courses manually.</p>
            <button
              type="button"
              onClick={addCourse}
              className="mt-2 inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-3 w-3" /> Add First Course
            </button>
          </div>
        )}
      </div>

      {/* ===== Section C: Computed GPA + Test Scores ===== */}
      <div className="space-y-4">
        <h3 className="font-semibold">GPA &amp; Test Scores</h3>

        {/* Computed GPA display */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border bg-gradient-to-br from-blue-50 to-white p-4 dark:from-blue-950/30 dark:to-background">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Unweighted GPA
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-600 dark:text-blue-400">
              {courses.length > 0 ? gpaResult.unweighted.toFixed(2) : '—'}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">4.0 scale, all courses</p>
          </div>
          <div className="rounded-lg border bg-gradient-to-br from-purple-50 to-white p-4 dark:from-purple-950/30 dark:to-background">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              FL SUS Weighted GPA
            </p>
            <p className="mt-1 text-2xl font-bold text-purple-600 dark:text-purple-400">
              {courses.length > 0 && gpaResult.coreCoursesUsed > 0
                ? gpaResult.weighted.toFixed(2)
                : '—'}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">Core courses, with bonus points</p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Core Courses
            </p>
            <p className="mt-1 text-2xl font-bold">{gpaResult.coreCoursesUsed}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {gpaResult.totalCoreCredits} credits
            </p>
          </div>
          <div className="rounded-lg border p-4">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Total Courses
            </p>
            <p className="mt-1 text-2xl font-bold">
              {courses.filter((c) => c.year_taken !== 'planned').length}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">{gpaResult.totalCredits} credits</p>
          </div>
        </div>

        <hr />

        {/* Test Scores */}
        <div>
          <h4 className="text-sm font-semibold">Standardized Test Scores</h4>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Leave blank if not yet taken. Many FL schools are test-optional.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            label="SAT Total"
            name="sat_total"
            error={errors.sat_total?.message}
            hint="400-1600"
          >
            <Input
              id="sat_total"
              type="number"
              min="400"
              max="1600"
              placeholder="e.g. 1420"
              {...register('sat_total', { valueAsNumber: true })}
            />
          </FormField>
          <FormField
            label="SAT Reading/Writing"
            name="sat_reading"
            error={errors.sat_reading?.message}
            hint="200-800"
          >
            <Input
              id="sat_reading"
              type="number"
              min="200"
              max="800"
              placeholder="e.g. 710"
              {...register('sat_reading', { valueAsNumber: true })}
            />
          </FormField>
          <FormField
            label="SAT Math"
            name="sat_math"
            error={errors.sat_math?.message}
            hint="200-800"
          >
            <Input
              id="sat_math"
              type="number"
              min="200"
              max="800"
              placeholder="e.g. 710"
              {...register('sat_math', { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <FormField
            label="ACT Composite"
            name="act_composite"
            error={errors.act_composite?.message}
            hint="1-36"
          >
            <Input
              id="act_composite"
              type="number"
              min="1"
              max="36"
              placeholder="e.g. 32"
              {...register('act_composite', { valueAsNumber: true })}
            />
          </FormField>
          <FormField
            label="TOEFL Score"
            name="toefl_score"
            error={errors.toefl_score?.message}
            hint="For international students (0-120)"
          >
            <Input
              id="toefl_score"
              type="number"
              min="0"
              max="120"
              placeholder="e.g. 105"
              {...register('toefl_score', { valueAsNumber: true })}
            />
          </FormField>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Class Rank"
            name="class_rank"
            error={errors.class_rank?.message}
            hint="Leave blank if school doesn't rank"
          >
            <Input
              id="class_rank"
              type="number"
              min="1"
              placeholder="e.g. 15"
              {...register('class_rank', { valueAsNumber: true })}
            />
          </FormField>
          <FormField label="Class Size" name="class_size" error={errors.class_size?.message}>
            <Input
              id="class_size"
              type="number"
              min="1"
              placeholder="e.g. 450"
              {...register('class_size', { valueAsNumber: true })}
            />
          </FormField>
        </div>
      </div>

      {/* ===== Section D: University Compatibility Matrix ===== */}
      {courses.length > 0 && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold">University Compatibility</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Based on your courses, GPA, and test scores vs. each university&apos;s requirements.
            </p>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-3 py-2 text-left font-medium">University</th>
                  <th className="px-3 py-2 text-center font-medium">Status</th>
                  <th className="px-3 py-2 text-center font-medium">GPA</th>
                  <th className="hidden px-3 py-2 text-center font-medium sm:table-cell">
                    Test Scores
                  </th>
                  <th className="px-3 py-2 text-left font-medium">Issues</th>
                  <th className="w-10 px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {compatibilityResults.map((result) => (
                  <CompatibilityRow
                    key={result.universityId}
                    result={result}
                    isExpanded={expandedUni === result.universityId}
                    onToggle={() =>
                      setExpandedUni(
                        expandedUni === result.universityId ? null : result.universityId,
                      )
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-green-600" /> On Track
            </span>
            <span className="inline-flex items-center gap-1">
              <AlertTriangle className="h-3 w-3 text-yellow-600" /> At Risk
            </span>
            <span className="inline-flex items-center gap-1">
              <XCircle className="h-3 w-3 text-red-600" /> Missing Reqs
            </span>
          </div>
        </div>
      )}

      {/* ===== Navigation ===== */}
      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => {
            // Save current state before navigating back
            updateStep('step3', {
              courses,
              class_rank: watchedScores.class_rank ?? undefined,
              class_size: watchedScores.class_size ?? undefined,
              sat_total: watchedScores.sat_total ?? undefined,
              sat_reading: watchedScores.sat_reading ?? undefined,
              sat_math: watchedScores.sat_math ?? undefined,
              act_composite: watchedScores.act_composite ?? undefined,
              toefl_score: watchedScores.toefl_score ?? undefined,
            });
            router.push('/onboarding/step/2');
          }}
          className="inline-flex items-center gap-2 rounded-lg border px-6 py-2.5 text-sm font-medium transition-colors hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Next: Activities
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

// ---------- Compatibility Row Sub-component ----------

function CompatibilityRow({
  result,
  isExpanded,
  onToggle,
}: {
  result: UniversityCompatibility;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  const statusIcon = {
    on_track: <CheckCircle2 className="h-4 w-4 text-green-600" />,
    at_risk: <AlertTriangle className="h-4 w-4 text-yellow-600" />,
    missing_requirements: <XCircle className="h-4 w-4 text-red-600" />,
  };

  const gpaStatusColors = {
    above: 'text-green-600',
    in_range: 'text-blue-600',
    below: 'text-red-600',
    unknown: 'text-muted-foreground',
  };

  const gpaStatusLabel = {
    above: 'Above 75th',
    in_range: 'In Range',
    below: 'Below 25th',
    unknown: '—',
  };

  const issueCount = result.missingSubjects.length + result.warnings.length;

  return (
    <>
      <tr
        className={cn(
          'border-b last:border-b-0 cursor-pointer transition-colors hover:bg-accent/30',
          isExpanded && 'bg-accent/20',
        )}
        onClick={onToggle}
      >
        <td className="px-3 py-2 font-medium">{result.shortName}</td>
        <td className="px-3 py-2 text-center">{statusIcon[result.status]}</td>
        <td
          className={cn(
            'px-3 py-2 text-center text-xs font-medium',
            gpaStatusColors[result.gpaStatus],
          )}
        >
          {result.gpaValue > 0 ? result.gpaValue.toFixed(2) : '—'}
          {result.gpaStatus !== 'unknown' && (
            <span className="block text-[10px] opacity-75">{gpaStatusLabel[result.gpaStatus]}</span>
          )}
        </td>
        <td
          className={cn(
            'hidden px-3 py-2 text-center text-xs font-medium sm:table-cell',
            gpaStatusColors[result.testScoreStatus],
          )}
        >
          {gpaStatusLabel[result.testScoreStatus]}
        </td>
        <td className="px-3 py-2 text-xs text-muted-foreground">
          {issueCount > 0 ? `${issueCount} issue${issueCount !== 1 ? 's' : ''}` : 'None'}
        </td>
        <td className="px-2 py-2">
          {issueCount > 0 &&
            (isExpanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ))}
        </td>
      </tr>
      {isExpanded && issueCount > 0 && (
        <tr>
          <td colSpan={6} className="border-b bg-accent/10 px-4 py-3">
            <div className="space-y-2 text-xs">
              {result.missingSubjects.map((ms) => (
                <div key={ms.subject} className="flex items-center gap-2">
                  <XCircle className="h-3 w-3 shrink-0 text-red-500" />
                  <span>
                    <strong>{ms.label}</strong>: {ms.have} year{ms.have !== 1 ? 's' : ''} of{' '}
                    {ms.need} required
                  </span>
                </div>
              ))}
              {result.warnings.map((w, i) => (
                <div key={i} className="flex items-center gap-2">
                  <AlertTriangle className="h-3 w-3 shrink-0 text-yellow-500" />
                  <span>{w}</span>
                </div>
              ))}
              {result.gpa25th !== undefined && (
                <div className="mt-1 text-muted-foreground">
                  GPA range: {result.gpa25th.toFixed(2)}
                  {result.gpa75th !== undefined && ` – ${result.gpa75th.toFixed(2)}`} (
                  {result.gpaScale})
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
