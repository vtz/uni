/**
 * Service Level Indicators (SLIs) and Service Level Objectives (SLOs)
 * Based on Google SRE Foundation practices.
 *
 * Golden Signals: Latency, Traffic, Errors, Saturation
 */

export interface SLI {
  name: string;
  description: string;
  unit: string;
  goldenSignal: 'latency' | 'traffic' | 'errors' | 'saturation';
}

export interface SLO {
  sli: string;
  target: number;
  window: '30d' | '7d' | '24h';
  description: string;
}

// ============================================================
// SLI Definitions
// ============================================================

export const SLIs: Record<string, SLI> = {
  // Latency
  API_LATENCY_P50: {
    name: 'API Latency P50',
    description: 'Median response time for tRPC API calls',
    unit: 'ms',
    goldenSignal: 'latency',
  },
  API_LATENCY_P99: {
    name: 'API Latency P99',
    description: '99th percentile response time for tRPC API calls',
    unit: 'ms',
    goldenSignal: 'latency',
  },
  AI_LATENCY_P50: {
    name: 'AI Response Latency P50',
    description: 'Median response time for AI agent calls',
    unit: 'ms',
    goldenSignal: 'latency',
  },

  // Traffic
  REQUESTS_PER_SECOND: {
    name: 'Requests per Second',
    description: 'Incoming HTTP requests per second',
    unit: 'req/s',
    goldenSignal: 'traffic',
  },
  ACTIVE_USERS: {
    name: 'Concurrent Active Users',
    description: 'Number of users with active sessions',
    unit: 'users',
    goldenSignal: 'traffic',
  },

  // Errors
  ERROR_RATE: {
    name: 'Error Rate',
    description: 'Percentage of requests resulting in 5xx errors',
    unit: '%',
    goldenSignal: 'errors',
  },
  AI_ERROR_RATE: {
    name: 'AI Error Rate',
    description: 'Percentage of AI calls that fail or timeout',
    unit: '%',
    goldenSignal: 'errors',
  },

  // Saturation
  MEMORY_USAGE: {
    name: 'Memory Usage',
    description: 'Server memory utilization percentage',
    unit: '%',
    goldenSignal: 'saturation',
  },
  DB_CONNECTION_POOL: {
    name: 'DB Connection Pool Usage',
    description: 'Percentage of database connection pool in use',
    unit: '%',
    goldenSignal: 'saturation',
  },
} as const;

// ============================================================
// SLO Definitions
// ============================================================

export const SLOs: SLO[] = [
  // Availability
  {
    sli: 'ERROR_RATE',
    target: 99.5,
    window: '30d',
    description: '99.5% of requests succeed (error budget: 0.5% = ~3.6h/month)',
  },

  // Latency
  {
    sli: 'API_LATENCY_P50',
    target: 200,
    window: '30d',
    description: '50% of API requests complete within 200ms',
  },
  {
    sli: 'API_LATENCY_P99',
    target: 2000,
    window: '30d',
    description: '99% of API requests complete within 2000ms',
  },
  {
    sli: 'AI_LATENCY_P50',
    target: 5000,
    window: '30d',
    description: '50% of AI responses complete within 5 seconds',
  },

  // AI Reliability
  {
    sli: 'AI_ERROR_RATE',
    target: 98,
    window: '7d',
    description: '98% of AI calls succeed (with fallback to secondary model)',
  },
];

// ============================================================
// Error Budget
// ============================================================

export interface ErrorBudget {
  sloName: string;
  totalBudgetMinutes: number;
  consumedMinutes: number;
  remainingPercent: number;
}

export function calculateErrorBudget(
  targetPercent: number,
  windowDays: number,
  downtimeMinutes: number,
): ErrorBudget {
  const totalMinutes = windowDays * 24 * 60;
  const budgetMinutes = totalMinutes * ((100 - targetPercent) / 100);
  const remainingPercent = Math.max(0, ((budgetMinutes - downtimeMinutes) / budgetMinutes) * 100);

  return {
    sloName: `${targetPercent}% over ${windowDays}d`,
    totalBudgetMinutes: Math.round(budgetMinutes * 100) / 100,
    consumedMinutes: downtimeMinutes,
    remainingPercent: Math.round(remainingPercent * 100) / 100,
  };
}
