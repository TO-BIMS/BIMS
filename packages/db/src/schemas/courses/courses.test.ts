import { describe, expect, it } from 'vitest';

import { classTimeSchema } from './class-time-schema';
import { recruitOptionSchema } from './recruit-option-schema';
import { recruitStateSchema } from './recruit-state-schema';
import { templateKeySchema } from './template-key-schema';

describe('04번 공용 enum', () => {
  it('값이 명세와 같다', () => {
    expect(templateKeySchema.options).toEqual(['fe', 'be', 'ai']);
    expect(recruitStateSchema.options).toEqual(['UPCOMING', 'OPEN', 'CLOSED']);
    expect(recruitOptionSchema.options).toEqual(['OFF', 'OPTIONAL', 'REQUIRED']);
  });
});

describe('classTimeSchema', () => {
  const base = { days: ['MON', 'WED', 'FRI'], start: '09:00', end: '18:00' };

  it('요일 순 정렬·중복 없음·end > start면 통과', () => {
    expect(classTimeSchema.safeParse(base).success).toBe(true);
    expect(
      classTimeSchema.safeParse({
        ...base,
        days: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      }).success,
    ).toBe(true);
  });

  it('요일 0개·중복·순서 틀림은 실패', () => {
    expect(classTimeSchema.safeParse({ ...base, days: [] }).success).toBe(false);
    expect(classTimeSchema.safeParse({ ...base, days: ['MON', 'MON'] }).success).toBe(false);
    expect(classTimeSchema.safeParse({ ...base, days: ['WED', 'MON'] }).success).toBe(false);
  });

  it('end가 start 이하면 실패', () => {
    expect(classTimeSchema.safeParse({ ...base, end: '09:00' }).success).toBe(false);
    expect(classTimeSchema.safeParse({ ...base, start: '18:00', end: '09:00' }).success).toBe(
      false,
    );
  });
});
