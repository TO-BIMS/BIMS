import { createScheduleRequestSchema } from './create-schedule-request-schema';
import { scheduleListQuerySchema } from './schedule-list-query-schema';
import { scheduleScopeQuerySchema } from './schedule-scope-query-schema';

const create = {
  cohortId: null,
  type: 'SPECIAL',
  title: '특강',
  startAt: '2026-12-11T01:00:00.000Z',
  endAt: '2026-12-11T03:00:00.000Z',
};

describe('04번 일정', () => {
  it('ScheduleListQuery: to ≥ from, 최대 62일', () => {
    expect(
      scheduleListQuerySchema.safeParse({ from: '2026-12-01', to: '2027-01-31' }).success,
    ).toBe(true);
    expect(
      scheduleListQuerySchema.safeParse({ from: '2026-12-01', to: '2027-02-01' }).success,
    ).toBe(false);
    expect(
      scheduleListQuerySchema.safeParse({ from: '2026-12-02', to: '2026-12-01' }).success,
    ).toBe(false);
  });

  it('CreateScheduleRequest: end > start, 같은 KST 날짜', () => {
    expect(createScheduleRequestSchema.safeParse(create).success).toBe(true);
    expect(
      createScheduleRequestSchema.safeParse({ ...create, endAt: create.startAt }).success,
    ).toBe(false);
    // 2026-12-11 23:00 KST ~ 2026-12-12 01:00 KST
    expect(
      createScheduleRequestSchema.safeParse({
        ...create,
        startAt: '2026-12-11T14:00:00.000Z',
        endAt: '2026-12-11T16:00:00.000Z',
      }).success,
    ).toBe(false);
  });

  it('CreateScheduleRequest: 반복 until은 시작일부터 1년 이내', () => {
    expect(
      createScheduleRequestSchema.safeParse({
        ...create,
        repeat: { weekdays: ['MON'], until: '2027-12-11' },
      }).success,
    ).toBe(true);
    expect(
      createScheduleRequestSchema.safeParse({
        ...create,
        repeat: { weekdays: ['MON'], until: '2027-12-12' },
      }).success,
    ).toBe(false);
    expect(
      createScheduleRequestSchema.safeParse({
        ...create,
        repeat: { weekdays: [], until: '2027-01-11' },
      }).success,
    ).toBe(false);
    expect(
      createScheduleRequestSchema.safeParse({
        ...create,
        repeat: { weekdays: ['MON'], until: '2026-12-10' },
      }).success,
    ).toBe(false);
  });

  it('ScheduleScopeQuery: 기본 one', () => {
    expect(scheduleScopeQuerySchema.parse({})).toEqual({ scope: 'one' });
    expect(scheduleScopeQuerySchema.safeParse({ scope: 'all' }).success).toBe(false);
  });
});
