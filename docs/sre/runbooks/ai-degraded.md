# Runbook: AI Service Degraded (P2)

## Trigger

AI error rate exceeds 10% for 5 minutes.

## Impact

AI-powered features (chat, essay review, recommendations) may be slow or unavailable.
Core features (profile, college list, timeline) remain functional.

## Investigation Steps

1. **Check circuit breaker state**: Should be `open` if failures exceeded threshold
2. **Check OpenAI status**: https://status.openai.com
3. **Check API key**: Verify quota and rate limits
4. **Review AI request logs**: Filter by `agent_type` for specific failures

## Mitigation

1. Circuit breaker will auto-fallback to secondary model (Claude)
2. If both providers down: Show "AI temporarily unavailable" message
3. Queue failed requests for retry when service recovers
4. If rate limit: Implement request queuing

## User Communication

- Show banner: "AI features may be slower than usual"
- Provide manual alternatives where possible
