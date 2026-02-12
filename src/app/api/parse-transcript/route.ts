import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { z } from 'zod';
import { courseSubjects, courseTypes, letterGrades, yearsTaken } from '@/lib/validators/onboarding';

// The schema for AI structured output
const parsedCoursesSchema = z.object({
  courses: z.array(
    z.object({
      name: z.string().describe('Course name as shown on transcript'),
      subject: z
        .enum(courseSubjects)
        .describe(
          'Academic subject area: english, math, science, social_studies, foreign_language, or elective',
        ),
      type: z
        .enum(courseTypes)
        .describe(
          'Course type: regular, honors, ap, ib, aice, or dual_enrollment. Infer from course name prefixes like "AP ", "IB ", "AICE ", "DE:", "Honors".',
        ),
      grade: z
        .enum(letterGrades)
        .describe(
          'Letter grade: A, B, C, D, or F. Convert from numeric if needed: 90-100=A, 80-89=B, 70-79=C, 60-69=D, below 60=F.',
        ),
      credits: z.number().describe('Credits: typically 1.0 for full year, 0.5 for semester course'),
      year_taken: z
        .enum(yearsTaken)
        .describe('Grade level when taken: 9, 10, 11, 12, or "planned" if not completed'),
    }),
  ),
  warnings: z.array(z.string()).describe('Any ambiguous courses or issues found during parsing'),
});

const SYSTEM_PROMPT = `You are a transcript parser for Florida high school students. Extract every course from this transcript into structured data.

For each course determine:
- name: the course name as shown on the transcript
- subject: classify into english, math, science, social_studies, foreign_language, or elective
  - English includes: English I/II/III/IV, Language Arts, Literature, Composition, Creative Writing
  - Math includes: Algebra, Geometry, Pre-Calculus, Calculus, Statistics, Trigonometry
  - Science includes: Biology, Chemistry, Physics, Environmental Science, Earth Science, Anatomy
  - Social Studies includes: US History, World History, Government, Economics, Psychology, Sociology, Geography
  - Foreign Language includes: Spanish, French, German, Latin, Chinese, Japanese, ASL, any other world language
  - Elective: anything that doesn't fit the above categories (PE, Art, Music, Computer Science, etc.)
- type: regular, honors, ap, ib, aice, or dual_enrollment
  - Look for prefixes: "AP ", "IB ", "AICE ", "DE:", "Dual Enrollment", "Honors", "Pre-IB", "Pre-AICE"
  - "Pre-IB" and "Pre-AICE" should be marked as "honors" (they are honors-level but not the full program)
  - If no prefix is found, use "regular"
- grade: letter grade A/B/C/D/F
  - Convert from numeric: 90-100=A, 80-89=B, 70-79=C, 60-69=D, below 60=F
  - Convert from GPA points: 4=A, 3=B, 2=C, 1=D, 0=F
  - If a +/- is present (e.g., B+), drop the modifier and use the base letter
- credits: typically 1.0 for a full-year course, 0.5 for a semester course. Infer from context.
- year_taken: the grade level (9, 10, 11, 12) when the course was taken, or "planned" if not yet completed

If you encounter ambiguous courses, include them with your best guess and add a warning message explaining the ambiguity.
If the text doesn't appear to be a transcript or has no recognizable courses, return an empty courses array with a warning.`;

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: Request) {
  // 1. Authenticate
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const text = formData.get('text') as string | null;

    if (!file && !text) {
      return NextResponse.json(
        { error: 'Either a file or text must be provided' },
        { status: 400 },
      );
    }

    // Build message content parts for GPT-4o
    const contentParts: Array<
      { type: 'text'; text: string } | { type: 'image'; image: string; mimeType?: string }
    > = [];

    if (text) {
      contentParts.push({
        type: 'text',
        text: `Here is the transcript text to parse:\n\n${text}`,
      });
    }

    if (file) {
      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 });
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const mimeType = file.type;

      if (mimeType === 'application/pdf') {
        // Convert PDF pages to images
        const { pdf } = await import('pdf-to-img');
        const pages: string[] = [];
        let pageNum = 0;

        for await (const page of await pdf(buffer, { scale: 2.0 })) {
          pageNum++;
          // page is a Buffer of the PNG image
          const base64 = Buffer.from(page).toString('base64');
          pages.push(base64);
          // Limit to first 10 pages to avoid excessive API costs
          if (pageNum >= 10) break;
        }

        if (pages.length === 0) {
          return NextResponse.json(
            { error: 'Could not extract any pages from the PDF' },
            { status: 400 },
          );
        }

        contentParts.push({
          type: 'text',
          text: `The following ${pages.length} image(s) are pages from a high school transcript PDF. Extract all courses from them.`,
        });

        for (const base64 of pages) {
          contentParts.push({
            type: 'image',
            image: base64,
            mimeType: 'image/png',
          });
        }
      } else if (
        mimeType.startsWith('image/') ||
        ['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)
      ) {
        // Direct image
        const base64 = buffer.toString('base64');
        contentParts.push({
          type: 'text',
          text: 'The following image is a high school transcript. Extract all courses from it.',
        });
        contentParts.push({
          type: 'image',
          image: base64,
          mimeType: mimeType as 'image/jpeg' | 'image/png' | 'image/webp',
        });
      } else {
        // Try to read as text (CSV, plain text)
        const textContent = buffer.toString('utf-8');
        contentParts.push({
          type: 'text',
          text: `Here is the transcript content (uploaded as ${file.name}):\n\n${textContent}`,
        });
      }
    }

    // 3. Call GPT-4o with structured output
    const result = await generateObject({
      model: openai('gpt-4o'),
      schema: parsedCoursesSchema,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: contentParts,
        },
      ],
    });

    return NextResponse.json({
      courses: result.object.courses,
      warnings: result.object.warnings,
    });
  } catch (error) {
    console.error('Transcript parsing error:', error);
    return NextResponse.json(
      {
        error: 'Failed to parse transcript. Please try again or enter courses manually.',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
