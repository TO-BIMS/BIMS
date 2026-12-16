import { beforeEach, describe, expect, it, vi } from 'vitest';

import { Cohort } from '../../models/cohorts';
import { Course } from '../../models/courses';
import { getCohortBadges } from './get-cohort-badges';

vi.mock('../../models/cohorts', () => ({ Cohort: { find: vi.fn() } }));
vi.mock('../../models/courses', () => ({ Course: { find: vi.fn() } }));

const found = (docs: unknown[]) => ({ lean: async () => docs }) as never;

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(Cohort.find).mockReturnValue(
    found([
      { _id: 'cohort-16', courseId: 'course-fe', number: 16 },
      { _id: 'cohort-x', courseId: 'course-none', number: 1 },
    ]),
  );
  vi.mocked(Course.find).mockReturnValue(found([{ _id: 'course-fe', code: 'FE' }]));
});

describe('getCohortBadges (09번 "카드 뱃지")', () => {
  it("'<과정 code> <기수 number>'로 만들고, 기수·과정을 찾지 못하면 뺀다", async () => {
    const badges = await getCohortBadges(['cohort-16', 'cohort-x', 'cohort-gone'] as never);
    expect([...badges]).toEqual([['cohort-16', 'FE 16']]);
    expect(Cohort.find).toHaveBeenCalledTimes(1);
    expect(Course.find).toHaveBeenCalledTimes(1);
  });

  it('기수가 없으면(뉴스만) 조회하지 않는다', async () => {
    expect((await getCohortBadges([undefined, null])).size).toBe(0);
    expect(Cohort.find).not.toHaveBeenCalled();
  });
});
