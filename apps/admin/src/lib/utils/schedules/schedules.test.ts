import type { ClassTime } from '@repo/db/schemas';

import { buildClassSchedules } from './build-class-schedules';

const NOW = new Date('2026-12-17T00:00:00.000Z');
const classTime: ClassTime = { days: ['MON', 'WED', 'FRI'], start: '09:00', end: '18:00' };

describe('buildClassSchedules', () => {
  it('기간 안의 수업 요일마다 하나, KST 09:00은 00:00Z로 저장한다', () => {
    // 2026-12-21(월) ~ 2026-12-27(일): 월·수·금 3일
    const schedules = buildClassSchedules({
      title: 'FE 16기 정규 수업',
      from: '2026-12-21',
      to: '2026-12-27',
      classTime,
      now: NOW,
    });

    expect(schedules.map((schedule) => schedule.startAt.toISOString())).toEqual([
      '2026-12-21T00:00:00.000Z',
      '2026-12-23T00:00:00.000Z',
      '2026-12-25T00:00:00.000Z',
    ]);
    expect(schedules[0]).toMatchObject({
      type: 'CLASS',
      source: 'AUTO',
      title: 'FE 16기 정규 수업',
    });
    expect(schedules[0]?.endAt.toISOString()).toBe('2026-12-21T09:00:00.000Z');
  });

  it('공휴일(2026-12-25 성탄절) 수업은 휴강으로 만들고, 다른 날은 휴강이 없다', () => {
    const schedules = buildClassSchedules({
      title: '수업',
      from: '2026-12-23',
      to: '2026-12-25',
      classTime,
      now: NOW,
    });

    expect(schedules[0]).not.toHaveProperty('canceledAt');
    expect(schedules[1]?.canceledAt).toBe(NOW);
  });

  it('from이 to보다 늦으면 아무것도 만들지 않는다', () => {
    const schedules = buildClassSchedules({
      title: '수업',
      from: '2026-12-28',
      to: '2026-12-27',
      classTime,
      now: NOW,
    });
    expect(schedules).toEqual([]);
  });
});
