import 'server-only';

import {
  Cohort,
  connectDB,
  getCohortBadges,
  Schedule,
  TeamProject,
  type CohortDoc,
  type ScheduleDoc,
} from '@repo/db';
import { KOREAN_HOLIDAYS } from '@repo/db/constants';
import { kstDateToUtc, utcToKstDate } from '@repo/utils';

import type { Schedule as ScheduleItem, ScheduleListQuery } from '@/lib/schema/schedules';
import { findAdminNames } from '@/lib/server/admin-users';

type ObjectId = CohortDoc['courseId'];
type ScheduleRecord = ScheduleDoc & { _id: ObjectId };
type CohortRecord = CohortDoc & { _id: ObjectId };

const DAY_MS = 24 * 60 * 60 * 1000;

/** 조회할 때 만드는 하루짜리 항목(모집·교육·팀 프로젝트의 시작·종료, 공휴일). 수정·삭제 불가 */
const derived = (
  type: ScheduleItem['type'],
  title: string,
  at: Date,
  cohort: CohortRecord | null,
  cohortBadge: string | null,
): ScheduleItem => ({
  id: null,
  cohortId: cohort ? String(cohort._id) : null,
  cohortName: cohort?.name ?? null,
  cohortBadge,
  adminUser: null,
  type,
  title,
  startAt: at.toISOString(),
  endAt: at.toISOString(),
  recurrenceId: null,
  source: null,
  canceledAt: null,
});

/** 평일 공휴일만 "휴무 · 성탄절"처럼 하나씩 (주요 일정 전용) */
const holidayItems = (from: string, to: string) => {
  const items: ScheduleItem[] = [];
  for (const [date, name] of Object.entries(KOREAN_HOLIDAYS)) {
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (date < from || date > to || weekday === 0 || weekday === 6) continue;
    items.push(derived('HOLIDAY', name, kstDateToUtc(date), null, null));
  }
  return items;
};

/**
 * 모집 시작·마감, 개강·수료(주요 일정만), 팀 프로젝트 시작·종료.
 * 주요 일정은 제목 앞에 기수 이름을 붙이고, 기수 캘린더는 뺀다(04번 "캘린더 두 가지")
 */
const periodItems = async (
  cohorts: CohortRecord[],
  cohortBadges: Map<string, string>,
  isMain: boolean,
  inRange: (at: Date) => boolean,
) => {
  const projects = await TeamProject.find(
    { cohortId: { $in: cohorts.map((cohort) => cohort._id) } },
    { cohortId: 1, round: 1, startDate: 1, endDate: 1 },
  ).lean();
  const items: ScheduleItem[] = [];
  for (const cohort of cohorts) {
    const cohortBadge = cohortBadges.get(String(cohort._id))!;
    const prefix = isMain ? `${cohort.name} ` : '';
    const periods: [ScheduleItem['type'], string, Date][] = [
      ['RECRUIT', '모집 시작', cohort.recruitStartAt],
      ['RECRUIT', '모집 마감', cohort.recruitEndAt],
    ];
    if (isMain) {
      periods.push(['COURSE', '개강', cohort.startDate], ['COURSE', '수료', cohort.endDate]);
    }
    for (const project of projects) {
      if (String(project.cohortId) !== String(cohort._id)) continue;
      const name = `${project.round}차 팀 프로젝트`;
      periods.push(['TEAM_PROJECT', `${name} 시작`, project.startDate]);
      periods.push(['TEAM_PROJECT', `${name} 종료`, project.endDate]);
    }
    for (const [type, title, at] of periods) {
      if (inRange(at)) items.push(derived(type, `${prefix}${title}`, at, cohort, cohortBadge));
    }
  }
  return items;
};

/** 주요 일정은 일반 수업을 빼고 직접 휴강한 수업만 보인다. 공휴일 자동 휴강은 공휴일 항목 하나로 대신한다 */
const isShownOnMain = (schedule: ScheduleRecord) =>
  schedule.type !== 'CLASS' || !KOREAN_HOLIDAYS[utcToKstDate(schedule.startAt)];

/** 범위와 하루라도 겹치는 일정 + 조회할 때 만드는 항목, startAt 순 */
export const listSchedules = async ({ cohortId, from, to }: ScheduleListQuery) => {
  await connectDB();
  const fromAt = kstDateToUtc(from);
  const toAt = new Date(kstDateToUtc(to).getTime() + DAY_MS);
  const inRange = (at: Date) => at >= fromAt && at < toAt;
  const overlap = { startAt: { $lt: toAt }, endAt: { $gte: fromAt } };
  const isMain = !cohortId;

  const scheduleFilter = isMain
    ? { ...overlap, $or: [{ type: { $ne: 'CLASS' as const } }, { canceledAt: { $ne: null } }] }
    : { ...overlap, cohortId };
  const cohortFilter = isMain ? {} : { _id: cohortId };
  const [stored, cohorts] = await Promise.all([
    Schedule.find(scheduleFilter).lean<ScheduleRecord[]>(),
    Cohort.find(cohortFilter, {
      name: 1,
      recruitStartAt: 1,
      recruitEndAt: 1,
      startDate: 1,
      endDate: 1,
    }).lean<CohortRecord[]>(),
  ]);
  const schedules = isMain ? stored.filter(isShownOnMain) : stored;

  const cohortNames = new Map(cohorts.map((cohort) => [String(cohort._id), cohort.name]));
  const [cohortBadges, adminNames] = await Promise.all([
    getCohortBadges(cohorts.map((cohort) => cohort._id)),
    findAdminNames(schedules.map((schedule) => schedule.adminUserId)),
  ]);
  const items: ScheduleItem[] = schedules.map((schedule) => ({
    id: String(schedule._id),
    cohortId: schedule.cohortId ? String(schedule.cohortId) : null,
    cohortName: schedule.cohortId ? (cohortNames.get(String(schedule.cohortId)) ?? null) : null,
    cohortBadge: cohortBadges.get(String(schedule.cohortId)) ?? null,
    adminUser: schedule.adminUserId
      ? { id: String(schedule.adminUserId), name: adminNames.get(String(schedule.adminUserId))! }
      : null,
    type: schedule.type,
    // SPEC: 04 연차·병가의 제목은 관리자 이름. 예전에 저장된 제목이 있어도 이름을 쓴다 (2026-12-21 PM 결정)
    title: (schedule.type === 'LEAVE'
      ? adminNames.get(String(schedule.adminUserId))
      : schedule.title)!,
    startAt: schedule.startAt.toISOString(),
    endAt: schedule.endAt.toISOString(),
    recurrenceId: schedule.recurrenceId ? String(schedule.recurrenceId) : null,
    source: schedule.source,
    canceledAt: schedule.canceledAt?.toISOString() ?? null,
  }));
  items.push(...(await periodItems(cohorts, cohortBadges, isMain, inRange)));
  if (isMain) items.push(...holidayItems(from, to));
  return items.sort((a, b) => a.startAt.localeCompare(b.startAt));
};
