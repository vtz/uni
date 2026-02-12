import { router } from '../trpc';
import { universityRouter } from './university';
import { studentRouter } from './student';
import { essayRouter } from './essay';

export const appRouter = router({
  university: universityRouter,
  student: studentRouter,
  essay: essayRouter,
});

export type AppRouter = typeof appRouter;
