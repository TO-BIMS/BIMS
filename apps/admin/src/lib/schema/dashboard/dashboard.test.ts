import { DEFAULT_OPERATION_SETTINGS } from '@repo/db/constants';

import { AT, ID } from '../test-fixtures';
import { cohortsBlockSchema } from './cohorts-block-schema';
import { weekBlockSchema } from './week-block-schema';

const cohort = {
  id: ID,
  courseCode: 'FE',
  courseName: '프론트엔드',
  number: 17,
  name: 'FE 17기',
  status: 'RECRUITING',
  recruitState: 'OPEN',
  recruitStartAt: AT,
  recruitEndAt: AT,
  startDate: '2027-03-02',
  endDate: '2027-08-31',
};

describe('15번 대시보드', () => {
  it('CohortsBlock: 해당 없는 항목은 null, 접수율은 100을 넘을 수 있다', () => {
    const result = cohortsBlockSchema.safeParse({
      cohorts: [
        {
          cohort,
          dday: { kind: 'RECRUIT_END', date: '2026-12-31', days: 20 },
          risks: null,
          learning: null,
          completion: null,
          enrollment: { confirmed: 9, total: 15 },
          recruitment: {
            received: 36,
            reviewed: 24,
            accepted: 15,
            rejected: 6,
            capacity: 30,
            receivedRate: 120,
            waiting: [{ applicationId: ID, name: '홍길동', createdAt: AT, waitingDays: 3 }],
            waitingCount: 15,
          },
        },
      ],
      criteria: DEFAULT_OPERATION_SETTINGS,
    });
    expect(result.success).toBe(true);
  });

  it('WeekBlock: 만든 기간 유형과 전체 일정을 받는다', () => {
    const item = {
      date: '2026-12-11',
      title: 'FE 17기 모집 마감',
      cohortId: null,
      cohortName: null,
      cohortBadge: null,
      canceledAt: null,
    };
    const parse = (type: string) =>
      weekBlockSchema.safeParse({
        from: '2026-12-07',
        to: '2026-12-13',
        items: [{ ...item, type }],
      }).success;
    expect(parse('RECRUIT')).toBe(true);
    expect(parse('LEAVE')).toBe(true);
    expect(parse('OTHER')).toBe(false);
  });
});
