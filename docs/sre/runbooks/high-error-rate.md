# Runbook: High Error Rate (P1)

## Trigger

Error rate exceeds 5% for 5 consecutive minutes.

## Impact

Users are experiencing failures. Core platform functionality degraded.

## Investigation Steps

1. **Check logs** for most common error types:
   - Filter by `level: error` in structured logs
   - Look for correlation IDs to trace request paths

2. **Check external services**:
   - Supabase status: https://status.supabase.com
   - OpenAI status: https://status.openai.com
   - Vercel status: https://www.vercel-status.com

3. **Check recent deployments**:
   - Review last 3 deploys in Vercel dashboard
   - Consider rollback if error started after deploy

4. **Check database**:
   - Connection pool saturation
   - Slow queries
   - RLS policy issues

## Mitigation

1. If caused by external service: Circuit breaker should activate. Verify fallback is working.
2. If caused by deploy: Rollback to previous version.
3. If caused by database: Scale connection pool or restart.

## Communication

- Notify team in Slack #incidents
- Update status page if user-facing impact > 5 minutes
