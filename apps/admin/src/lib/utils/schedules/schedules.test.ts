import type { ClassTime } from '@repo/db/schemas';

import type { Schedule } from '@/lib/schema/schedules';

import { buildClassSchedules } from './build-class-schedules';
import { getMonthWeeks, shiftMonth } from './month-weeks';
import { getKstDates, toCalendarEntry } from './schedule-display';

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

describe('달력 날짜 (ADM-06)', () => {
  it('달을 옮기면 해가 바뀌어도 맞다', () => {
    expect(shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  });

  it('첫 주는 일요일부터, 마지막 주는 그 달 마지막 날이 든 주까지다', () => {
    const december = getMonthWeeks('2026-12');
    expect(december).toHaveLength(5);
    expect(december[0]![0]).toBe('2026-11-29');
    expect(december[4]![6]).toBe('2027-01-02');
    // 2026-08: 토요일에 시작해 6주
    expect(getMonthWeeks('2026-08')).toHaveLength(6);
    // 2026-02: 일요일에 시작해 토요일에 끝나 4주
    expect(getMonthWeeks('2026-02')).toHaveLength(4);
  });
});

const schedule = (fields: Partial<Schedule>): Schedule => ({
  id: 'schedule-1',
  cohortId: 'cohort-fe16',
  cohortName: 'FE 16기',
  cohortBadge: 'FE 16',
  adminUser: null,
  type: 'SPECIAL',
  title: '현직자 멘토링',
  // KST 2026-12-11 19:00 ~ 21:00
  startAt: '2026-12-11T10:00:00.000Z',
  endAt: '2026-12-11T12:00:00.000Z',
  recurrenceId: null,
  source: 'MANUAL',
  canceledAt: null,
  ...fields,
});

describe('일정 칸 문구와 색 (ADM-06)', () => {
  it('주요 일정은 대상을 붙이고, 기수 일정은 과정 색, 전체 일정은 보라색이다', () => {
    expect(toCalendarEntry(schedule({}), true, 'FE')).toMatchObject({
      label: '행사 · 현직자 멘토링 · FE 16기',
      tone: 'fe',
    });
    expect(
      toCalendarEntry(schedule({ cohortId: null, cohortName: null }), true, null),
    ).toMatchObject({ label: '행사 · 현직자 멘토링 · 전체', tone: 'brand' });
  });

  it('기수 캘린더는 시간을 붙이고, 수업은 시작 ~ 끝, 휴강은 빨간색이다', () => {
    expect(toCalendarEntry(schedule({}), false, 'FE').label).toBe('행사 · 현직자 멘토링 19:00');
    const lesson = schedule({
      type: 'CLASS',
      startAt: '2026-12-11T00:00:00.000Z',
      endAt: '2026-12-11T09:00:00.000Z',
    });
    expect(toCalendarEntry(lesson, false, 'FE')).toMatchObject({
      label: '수업 · 09:00 ~ 18:00',
      tone: 'class',
    });
    const canceled = { ...lesson, canceledAt: '2026-12-01T00:00:00.000Z' };
    expect(toCalendarEntry(canceled, false, 'FE').label).toBe('휴강 · 09:00 ~ 18:00');
    expect(toCalendarEntry(canceled, true, 'FE')).toMatchObject({
      label: '휴강 · FE 16기 09:00',
      tone: 'canceled',
    });
  });

  it('서버가 만든 항목은 제목만, 연차·휴무는 유형 이름을 붙인다', () => {
    const recruit = schedule({ id: null, type: 'RECRUIT', title: 'BE 9기 모집 마감' });
    expect(toCalendarEntry(recruit, true, 'BE')).toMatchObject({
      label: 'BE 9기 모집 마감',
      tone: 'be',
    });
    const leave = schedule({ type: 'LEAVE', title: '데모 관리자', cohortId: null });
    expect(toCalendarEntry(leave, true, null).label).toBe('연차·병가 · 데모 관리자');
    const holiday = schedule({ id: null, type: 'HOLIDAY', title: '성탄절', cohortId: null });
    expect(toCalendarEntry(holiday, true, null)).toMatchObject({
      label: '휴무 · 성탄절',
      tone: 'holiday',
    });
  });
});

describe('일정이 걸친 날짜 (ADM-06)', () => {
  it('한국 시간 날짜로 칸을 정한다(UTC로는 전날)', () => {
    // KST 2026-12-17 08:00 ~ 10:00
    const morning = schedule({
      startAt: '2026-12-16T23:00:00.000Z',
      endAt: '2026-12-17T01:00:00.000Z',
    });
    expect(getKstDates(morning)).toEqual(['2026-12-17']);
  });

  it('여러 날 일정은 날마다, 서버가 만든 하루짜리(시작 = 끝)는 하루다', () => {
    // KST 2026-12-21 09:00 ~ 12-23 18:00
    const leave = schedule({
      startAt: '2026-12-21T00:00:00.000Z',
      endAt: '2026-12-23T09:00:00.000Z',
    });
    expect(getKstDates(leave)).toEqual(['2026-12-21', '2026-12-22', '2026-12-23']);
    // KST 2026-12-18 00:00
    const derived = schedule({
      startAt: '2026-12-17T15:00:00.000Z',
      endAt: '2026-12-17T15:00:00.000Z',
    });
    expect(getKstDates(derived)).toEqual(['2026-12-18']);
  });
});
