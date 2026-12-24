import { describe, expect, it } from 'vitest';

import { getCohortStatus } from './get-cohort-status';
import { getRecruitState } from './get-recruit-state';

describe('getCohortStatus', () => {
  const endDate = new Date('2026-12-24T00:00:00+09:00');

  it('수료일 23:59(KST)까지는 저장된 상태, 다음 날 0시부터 ENDED', () => {
    for (const status of ['RECRUITING', 'IN_PROGRESS'] as const) {
      const at = (now: string) => getCohortStatus({ status, endDate }, new Date(now));
      expect(at('2026-12-24T23:59:59+09:00')).toBe(status);
      expect(at('2026-12-25T00:00:00+09:00')).toBe('ENDED');
    }
  });

  it('조기 종료한 기수는 수료일 전에도 ENDED', () => {
    const now = new Date('2026-12-01T00:00:00+09:00');
    expect(getCohortStatus({ status: 'ENDED', endDate }, now)).toBe('ENDED');
  });
});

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
