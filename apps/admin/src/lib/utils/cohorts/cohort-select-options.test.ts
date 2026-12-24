import type { AdminCohortListItem } from '@/lib/schema/cohorts';

import { toCohortOptions, toCourseOptions } from './cohort-select-options';

const createCohort = (
  id: string,
  courseId: string,
  status: AdminCohortListItem['status'],
): AdminCohortListItem => ({
  id,
  courseId,
  courseName: `${courseId} 과정`,
  courseCode: courseId,
  number: 1,
  name: id,
  status,
  recruitState: 'CLOSED',
  recruitStartAt: '2026-01-01T00:00:00.000Z',
  recruitEndAt: '2026-01-02T00:00:00.000Z',
  startDate: '2026-02-01',
  endDate: '2026-12-31',
  capacity: 30,
  studentCount: 18,
  applicationCount: null,
  acceptedCount: 0,
  createdAt: '2026-12-01T00:00:00.000Z',
});

const cohorts = [
  createCohort('FE 16기', 'FE', 'IN_PROGRESS'),
  createCohort('BE 8기', 'BE', 'RECRUITING'),
  createCohort('FE 15기', 'FE', 'ENDED'),
];

describe('기수 선택지 (ADM-11·12)', () => {
  it('과정은 겹치지 않게 처음 나온 순서대로 만든다', () => {
    expect(toCourseOptions(cohorts)).toEqual([
      { value: 'FE', label: 'FE 과정' },
      { value: 'BE', label: 'BE 과정' },
    ]);
  });

  it('기수는 고른 과정의 것만 상태 이름과 함께 만든다', () => {
    expect(toCohortOptions(cohorts, 'FE')).toEqual([
      { value: 'FE 16기', label: 'FE 16기 (진행 중)' },
      { value: 'FE 15기', label: 'FE 15기 (종료)' },
    ]);
    expect(toCohortOptions(cohorts, '')).toEqual([]);
  });
});
