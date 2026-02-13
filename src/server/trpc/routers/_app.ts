import { router } from '../trpc';
import { universityRouter } from './university';
import { studentRouter } from './student';
import { essayRouter } from './essay';
import { adminRouter } from './admin';

export const appRouter = router({
  university: universityRouter,
  student: studentRouter,
  essay: essayRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;
