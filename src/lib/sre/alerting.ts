import { logger } from '@/lib/logger';

/**
 * Alert severity levels based on Google SRE practices.
 */
export type AlertSeverity = 'P1' | 'P2' | 'P3';

export interface AlertRule {
  name: string;
  severity: AlertSeverity;
  condition: string;
  description: string;
  runbookUrl?: string;
}

/**
 * Defined alert rules for the platform.
 */
export const alertRules: AlertRule[] = [
  // P1 - Critical (page on-call immediately)
  {
    name: 'high_error_rate',
    severity: 'P1',
    condition: 'error_rate > 5% for 5 minutes',
    description: 'Error rate exceeds 5% for 5 consecutive minutes',
    runbookUrl: '/docs/sre/runbooks/high-error-rate.md',
  },
  {
    name: 'api_down',
    severity: 'P1',
    condition: 'health_check fails for 3 consecutive checks',
    description: 'Health check endpoint returning non-200 status',
    runbookUrl: '/docs/sre/runbooks/api-down.md',
  },

  // P2 - High (respond within 1 hour)
  {
    name: 'high_latency',
    severity: 'P2',
    condition: 'p99_latency > 5000ms for 10 minutes',
    description: 'API P99 latency exceeds 5 seconds',
    runbookUrl: '/docs/sre/runbooks/high-latency.md',
  },
  {
    name: 'ai_degraded',
    severity: 'P2',
    condition: 'ai_error_rate > 10% for 5 minutes',
    description: 'AI service error rate above threshold, fallback may be active',
    runbookUrl: '/docs/sre/runbooks/ai-degraded.md',
  },
  {
    name: 'error_budget_burn',
    severity: 'P2',
    condition: 'error_budget_remaining < 25%',
    description: 'Error budget consumption rate exceeds expected pace',
  },

  // P3 - Medium (respond within 24 hours)
  {
    name: 'elevated_latency',
    severity: 'P3',
    condition: 'p50_latency > 500ms for 30 minutes',
    description: 'Median latency elevated above normal',
  },
  {
    name: 'high_memory',
    severity: 'P3',
    condition: 'memory_usage > 85% for 15 minutes',
    description: 'Server memory usage approaching limits',
  },
];

/**
 * Evaluate an alert condition and trigger if necessary.
 * In production, this integrates with PagerDuty, Slack, etc.
 */
export function triggerAlert(rule: AlertRule, context: Record<string, unknown> = {}): void {
  const log = logger.child({ alert: rule.name, severity: rule.severity });

  switch (rule.severity) {
    case 'P1':
      log.fatal({ ...context, runbook: rule.runbookUrl }, `[P1 ALERT] ${rule.description}`);
      // TODO: Integrate PagerDuty / webhook
      break;
    case 'P2':
      log.error({ ...context, runbook: rule.runbookUrl }, `[P2 ALERT] ${rule.description}`);
      // TODO: Integrate Slack notification
      break;
    case 'P3':
      log.warn({ ...context }, `[P3 ALERT] ${rule.description}`);
      break;
  }
}
