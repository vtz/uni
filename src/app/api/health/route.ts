import { NextResponse } from 'next/server';

interface HealthResponse {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: string;
  version: string;
  uptime: number;
  checks: Record<string, { status: 'pass' | 'fail'; latency_ms?: number; message?: string }>;
}

const startTime = Date.now();

export async function GET(): Promise<NextResponse<HealthResponse>> {
  const checks: HealthResponse['checks'] = {};

  // Basic runtime check
  checks['runtime'] = { status: 'pass' };

  // TODO: Add database connectivity check
  // TODO: Add AI service availability check
  // TODO: Add external service checks

  const allPassing = Object.values(checks).every((c) => c.status === 'pass');

  const response: HealthResponse = {
    status: allPassing ? 'healthy' : 'degraded',
    timestamp: new Date().toISOString(),
    version: process.env['npm_package_version'] ?? '0.1.0',
    uptime: Math.floor((Date.now() - startTime) / 1000),
    checks,
  };

  return NextResponse.json(response, {
    status: allPassing ? 200 : 503,
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
    },
  });
}
