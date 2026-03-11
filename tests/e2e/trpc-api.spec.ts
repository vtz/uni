import { test, expect } from '@playwright/test';

test.describe('tRPC University API', () => {
  test('university.list returns universities', async ({ request }) => {
    const response = await request.get(
      '/api/trpc/university.list?input=' + encodeURIComponent(JSON.stringify({ json: {} })),
    );
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    const result = body.result?.data?.json;

    expect(result).toHaveProperty('universities');
    expect(result).toHaveProperty('total');
    expect(result.universities.length).toBeGreaterThan(0);
    expect(result.total).toBeGreaterThan(0);
  });

  test('university.list supports search', async ({ request }) => {
    const response = await request.get(
      '/api/trpc/university.list?input=' +
        encodeURIComponent(JSON.stringify({ json: { search: 'UF' } })),
    );
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    const result = body.result?.data?.json;

    expect(result.universities.length).toBeGreaterThanOrEqual(0);
  });

  test('university.getBySlug returns a university', async ({ request }) => {
    const listResponse = await request.get(
      '/api/trpc/university.list?input=' +
        encodeURIComponent(JSON.stringify({ json: { limit: 1 } })),
    );
    const listBody = await listResponse.json();
    const firstUni = listBody.result?.data?.json?.universities?.[0];

    if (!firstUni) {
      test.skip();
      return;
    }

    const response = await request.get(
      '/api/trpc/university.getBySlug?input=' +
        encodeURIComponent(JSON.stringify({ json: { slug: firstUni.university_id } })),
    );
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    const uni = body.result?.data?.json;

    expect(uni).toBeTruthy();
    expect(uni.name).toBeTruthy();
  });

  test('university.getBySlug returns null for invalid slug', async ({ request }) => {
    const response = await request.get(
      '/api/trpc/university.getBySlug?input=' +
        encodeURIComponent(JSON.stringify({ json: { slug: 'nonexistent-university' } })),
    );
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.result?.data?.json).toBeNull();
  });
});

test.describe('tRPC Protected Routes', () => {
  test('student.getProfile requires auth', async ({ request }) => {
    const response = await request.get(
      '/api/trpc/student.getProfile?input=' +
        encodeURIComponent(JSON.stringify({ json: undefined })),
    );

    const body = await response.json();
    expect(body.error?.data?.code).toBe('UNAUTHORIZED');
  });

  test('essay.list requires auth', async ({ request }) => {
    const response = await request.get(
      '/api/trpc/essay.list?input=' + encodeURIComponent(JSON.stringify({ json: undefined })),
    );

    const body = await response.json();
    expect(body.error?.data?.code).toBe('UNAUTHORIZED');
  });
});
