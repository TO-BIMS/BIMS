import { DEFAULT_OPERATION_SETTINGS } from '@repo/db/constants';

import { operationSettingsSchema } from './operation-settings-schema';

describe('20번 운영 설정', () => {
  it('기본값은 통과하고 범위 밖·소수는 거부한다', () => {
    const parse = (body: object) =>
      operationSettingsSchema.safeParse({ ...DEFAULT_OPERATION_SETTINGS, ...body }).success;
    expect(parse({})).toBe(true);
    expect(parse({ attendanceRateMin: 0 })).toBe(false);
    expect(parse({ attendanceRateMin: 101 })).toBe(false);
    expect(parse({ consecutiveAbsenceAlert: 31 })).toBe(false);
    expect(parse({ lateCountAlert: 1.5 })).toBe(false);
  });
});
