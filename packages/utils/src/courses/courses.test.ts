import { describe, expect, it } from 'vitest';

import { getRecruitState } from './get-recruit-state';

describe('getRecruitState', () => {
  const cohort = {
    recruitStartAt: new Date('2026-12-01T00:00:00Z'),
    recruitEndAt: new Date('2026-12-10T00:00:00Z'),
  };

  it('시작 전은 UPCOMING, 시작·마감 시각은 OPEN, 마감 뒤는 CLOSED', () => {
    expect(getRecruitState(cohort, new Date('2026-11-30T23:59:59Z'))).toBe('UPCOMING');
    expect(getRecruitState(cohort, cohort.recruitStartAt)).toBe('OPEN');
    expect(getRecruitState(cohort, cohort.recruitEndAt)).toBe('OPEN');
    expect(getRecruitState(cohort, new Date('2026-12-10T00:00:01Z'))).toBe('CLOSED');
  });
});
