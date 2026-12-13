import { dataResponse, errorResponseSchema, pageResponse } from '@repo/db/schemas';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import { apiErrors } from '../errors/api-errors';
import { buildPageMeta } from './build-page-meta';
import { respondData } from './respond-data';
import { respondError } from './respond-error';
import { respondPage } from './respond-page';

const itemSchema = z.object({ id: z.string() });

describe('respondData', () => {
  it('{ data }와 상태 코드', async () => {
    const response = respondData({ id: 'a' }, 201);
    expect(response.status).toBe(201);
    const body: unknown = await response.json();
    expect(dataResponse(itemSchema).parse(body)).toEqual({ data: { id: 'a' } });
  });
});

describe('respondPage', () => {
  it('{ data, page }', async () => {
    const response = respondPage([{ id: 'a' }], buildPageMeta({ page: 1, limit: 10, total: 1 }));
    expect(response.status).toBe(200);
    const body: unknown = await response.json();
    expect(pageResponse(itemSchema).safeParse(body).success).toBe(true);
  });
});

describe('respondError', () => {
  it('{ error }와 상태 코드', async () => {
    const response = respondError(apiErrors.forbidden());
    expect(response.status).toBe(403);
    expect(response.headers.get('Retry-After')).toBeNull();
    const body: unknown = await response.json();
    expect(errorResponseSchema.parse(body).error.code).toBe('FORBIDDEN');
  });

  it('429는 Retry-After 헤더도 보낸다', () => {
    expect(respondError(apiErrors.rateLimited(120)).headers.get('Retry-After')).toBe('120');
  });
});

describe('buildPageMeta', () => {
  it.each([
    [0, 0],
    [10, 1],
    [11, 2],
    [100, 10],
  ])('total %i, limit 10 → totalPages %i', (total, totalPages) => {
    expect(buildPageMeta({ page: 1, limit: 10, total }).totalPages).toBe(totalPages);
  });
});
