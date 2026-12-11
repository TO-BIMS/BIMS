import { describe, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';

import { adminPageQuerySchema } from './admin-page-query-schema';
import { adminRefSchema } from './admin-ref-schema';
import { emailResultSchema } from './email-result-schema';
import { hhmmSchema } from './hhmm-schema';
import { idSchema } from './id-schema';
import { isoDateSchema } from './iso-date-schema';
import { isoDateTimeSchema } from './iso-date-time-schema';
import { okSchema } from './ok-schema';
import { pageQuerySchema } from './page-query-schema';
import { publicUrlSchema } from './public-url-schema';
import { storageKeySchema } from './storage-key-schema';
import { weekdaySchema } from './weekday-schema';

const ID = '6751a1b2c3d4e5f6a7b8c9d0';

describe('00번 공통 타입', () => {
  it('Id: 24자 hex만 통과', () => {
    expect(idSchema.safeParse(ID).success).toBe(true);
    expect(idSchema.safeParse(ID.slice(1)).success).toBe(false);
    expect(idSchema.safeParse(`${ID.slice(1)}z`).success).toBe(false);
  });

  it('IsoDateTime·IsoDate·HHmm 형식', () => {
    expect(isoDateTimeSchema.safeParse('2026-12-11T01:00:00.000Z').success).toBe(true);
    expect(isoDateTimeSchema.safeParse('2026-12-11').success).toBe(false);
    expect(isoDateSchema.safeParse('2026-12-11').success).toBe(true);
    expect(isoDateSchema.safeParse('2026-13-01').success).toBe(false);
    expect(hhmmSchema.safeParse('09:00').success).toBe(true);
    expect(hhmmSchema.safeParse('23:59').success).toBe(true);
    expect(hhmmSchema.safeParse('24:00').success).toBe(false);
    expect(hhmmSchema.safeParse('9:00').success).toBe(false);
  });

  it('PublicUrl은 전체 URL, StorageKey는 키만', () => {
    expect(publicUrlSchema.safeParse('https://cdn.example.com/cms/a.webp').success).toBe(true);
    expect(storageKeySchema.safeParse('temp/a.webp').success).toBe(true);
    expect(storageKeySchema.safeParse('board/a.webp').success).toBe(true);
    expect(storageKeySchema.safeParse('').success).toBe(false);
    expect(storageKeySchema.safeParse('https://cdn.example.com/a.webp').success).toBe(false);
    expect(storageKeySchema.safeParse('/board/a.webp').success).toBe(false);
  });

  it('Ok·Weekday·AdminRef·EmailResult', () => {
    expect(okSchema.safeParse({ ok: true }).success).toBe(true);
    expect(okSchema.safeParse({ ok: false }).success).toBe(false);
    expect(weekdaySchema.safeParse('MON').success).toBe(true);
    expect(weekdaySchema.safeParse('mon').success).toBe(false);
    expect(adminRefSchema.safeParse({ id: ID, name: '관리자' }).success).toBe(true);
    expect(emailResultSchema.options).toEqual([
      'SENT',
      'SKIPPED_NO_KEY',
      'SKIPPED_DAILY_LIMIT',
      'FAILED',
    ]);
  });

  it('PageQuery: 문자열 숫자를 받고 기본 1, limit은 버린다', () => {
    expect(pageQuerySchema.parse({})).toEqual({ page: 1 });
    expect(pageQuerySchema.parse({ page: '3', limit: '50' })).toEqual({ page: 3 });
    expect(pageQuerySchema.safeParse({ page: '0' }).success).toBe(false);
    expect(pageQuerySchema.safeParse({ page: '1.5' }).success).toBe(false);
  });

  it('AdminPageQuery: limit 기본 20, 최대 100', () => {
    expect(adminPageQuerySchema.parse({})).toEqual({ page: 1, limit: 20 });
    expect(adminPageQuerySchema.parse({ page: '2', limit: '100' })).toEqual({
      page: 2,
      limit: 100,
    });
    expect(adminPageQuerySchema.safeParse({ limit: '101' }).success).toBe(false);
  });

  it('z.infer 타입', () => {
    expectTypeOf<z.infer<typeof adminRefSchema>>().toEqualTypeOf<{ id: string; name: string }>();
    expectTypeOf<z.output<typeof adminPageQuerySchema>>().toEqualTypeOf<{
      page: number;
      limit: number;
    }>();
  });
});
