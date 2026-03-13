import { router } from '../trpc';
import { universityRouter } from './university';
import { studentRouter } from './student';
import { essayRouter } from './essay';
import { adminRouter } from './admin';
import { onboardingRouter } from './onboarding';
import { readinessRouter } from './readiness';
import { testimonialRouter } from './testimonial';
import { featureFlagRouter } from './feature-flag';
import { blogRouter } from './blog';

export const appRouter = router({
  university: universityRouter,
  student: studentRouter,
  essay: essayRouter,
  admin: adminRouter,
  onboarding: onboardingRouter,
  readiness: readinessRouter,
  testimonial: testimonialRouter,
  featureFlag: featureFlagRouter,
  blog: blogRouter,
});

export type AppRouter = typeof appRouter;
