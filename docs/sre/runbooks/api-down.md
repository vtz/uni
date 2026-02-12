# Runbook: API Down (P1)

## Trigger

Health check endpoint (`/api/health`) returning non-200 for 3 consecutive checks.

## Impact

Complete platform outage. No users can access the application.

## Investigation Steps

1. **Verify from multiple locations**: Check from different networks
2. **Check Vercel status**: https://www.vercel-status.com
3. **Check DNS**: Verify domain resolution
4. **Check SSL certificates**: Ensure not expired
5. **Review Vercel deployment logs**

## Mitigation

1. If Vercel outage: Wait or switch to backup deployment
2. If DNS issue: Check domain registrar settings
3. If deploy broken: Instant rollback via Vercel dashboard

## Communication

- Immediately notify team lead
- Post to status page within 5 minutes
