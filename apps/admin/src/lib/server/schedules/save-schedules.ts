import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import {
  Attendance,
  Cohort,
  connectDB,
  getMongoDb,
  Schedule,
  toObjectId,
  type ScheduleDoc,
} from '@repo/db';
import { KOREAN_HOLIDAYS, WEEKDAYS } from '@repo/db/constants';
import { utcToKstDate } from '@repo/utils';

import type { CreateScheduleRequest, UpdateScheduleRequest } from '@/lib/schema/schedules';

type ObjectId = ScheduleDoc['cohortId'];
type ScheduleRecord = ScheduleDoc & { _id: NonNullable<ObjectId> };
type Scope = 'one' | 'following';

const DAY_MS = 24 * 60 * 60 * 1000;
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** UTC 시각의 KST 'HH:mm' */
const kstTime = (date: Date) =>
  new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(11, 16);
/** KST 날짜 + KST 'HH:mm' → UTC 시각 */
const atKst = (date: string, time: string) => new Date(`${date}T${time}:00+09:00`);
const weekdayOf = (date: string) => WEEKDAYS[(new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7]!;
const nextDate = (date: string) =>
  new Date(Date.parse(`${date}T00:00:00Z`) + DAY_MS).toISOString().slice(0, 10);

/** 연차·병가 대상: 활성 관리자 누구나 (04번, 2026-12-17) */
const checkLeaveAdmin = async (adminUserId: string) => {
  const active = await getMongoDb()
    .collection('admin_user')
    .countDocuments({ _id: toObjectId(adminUserId), banned: { $ne: true }, deletedAt: null });
  if (active === 0) throw apiErrors.validation({ adminUserId: '관리자를 선택해 주세요.' });
};

/** 반복: 시작일부터 until까지 고른 요일마다, 공휴일은 건너뛴다(04번, 2026-12-16) */
const repeatDates = (startDate: string, repeat: NonNullable<CreateScheduleRequest['repeat']>) => {
  const dates: string[] = [];
  for (let date = startDate; date <= repeat.until; date = nextDate(date)) {
    const weekday = weekdayOf(date);
    if (repeat.weekdays.some((day) => day === weekday) && !KOREAN_HOLIDAYS[date]) {
      dates.push(date);
    }
  }
  return dates;
};

/** 직접 등록. source는 받지 않고 MANUAL로 저장한다 */
export const createSchedules = async (body: CreateScheduleRequest) => {
  const mongoose = await connectDB();
  if (body.cohortId && !(await Cohort.exists({ _id: body.cohortId }))) {
    throw apiErrors.validation({ cohortId: '기수를 선택해 주세요.' });
  }
  if (body.adminUserId) await checkLeaveAdmin(body.adminUserId);
  const startAt = new Date(body.startAt);
  const endAt = new Date(body.endAt);
  const base = {
    cohortId: body.cohortId,
    adminUserId: body.adminUserId,
    type: body.type,
    // SPEC: 04 연차·병가는 제목을 저장하지 않는다 (2026-12-21 PM 결정)
    title: body.type === 'LEAVE' ? undefined : body.title,
    source: 'MANUAL' as const,
  };
  if (!body.repeat) {
    await Schedule.create({ ...base, startAt, endAt });
    return { createdCount: 1, recurrenceId: null };
  }

  const dates = repeatDates(utcToKstDate(startAt), body.repeat);
  if (dates.length === 0) {
    throw apiErrors.validation({
      repeat: '등록할 날짜가 없습니다. 반복 요일과 종료일을 확인해 주세요.',
    });
  }
  const recurrenceId = new mongoose.Types.ObjectId();
  const [start, end] = [kstTime(startAt), kstTime(endAt)];
  await Schedule.insertMany(
    dates.map((date) => ({
      ...base,
      startAt: atKst(date, start),
      endAt: atKst(date, end),
      recurrenceId,
    })),
  );
  return { createdCount: dates.length, recurrenceId: String(recurrenceId) };
};

const findSchedule = async (id: string) => {
  await connectDB();
  const schedule = await Schedule.findById(id).lean<ScheduleRecord>();
  if (!schedule) throw apiErrors.notFound();
  return schedule;
};

/** scope=following이면 같은 반복 묶음의 이 일정부터. 반복이 아니면 이 일정만 */
const findTargets = async (schedule: ScheduleRecord, scope: Scope) => {
  if (scope === 'one' || !schedule.recurrenceId) return [schedule];
  return Schedule.find({
    recurrenceId: schedule.recurrenceId,
    startAt: { $gte: schedule.startAt },
  }).lean<ScheduleRecord[]>();
};

const FIXED_TYPES = ['CLASS', 'LEAVE'];
const fieldError = (field: string, message: string) => apiErrors.validation({ [field]: message });

/** 유형·휴강·관리자 규칙 (04번 UpdateScheduleRequest) */
const checkUpdate = async (schedule: ScheduleRecord, body: UpdateScheduleRequest) => {
  const type = body.type ?? schedule.type;
  const typeChanged = type !== schedule.type;
  if (typeChanged && (FIXED_TYPES.includes(type) || FIXED_TYPES.includes(schedule.type))) {
    throw fieldError('type', '이 일정은 유형을 바꿀 수 없습니다.');
  }
  if (body.canceled !== undefined && type !== 'CLASS') {
    throw fieldError('canceled', '수업만 휴강 처리할 수 있습니다.');
  }
  if (body.adminUserId && type !== 'LEAVE') {
    throw fieldError('adminUserId', '관리자는 연차·병가에만 선택할 수 있습니다.');
  }
  if (body.adminUserId) await checkLeaveAdmin(body.adminUserId);
};

/** scope=one: 시각을 그대로 바꾼다. 같은 날·최대 366일 규칙은 등록과 같다 */
const checkOneTime = (schedule: ScheduleRecord, startAt: Date, endAt: Date) => {
  if (endAt <= startAt) throw fieldError('endAt', '종료 시각은 시작 시각보다 늦어야 합니다.');
  const days = (Date.parse(utcToKstDate(endAt)) - Date.parse(utcToKstDate(startAt))) / DAY_MS;
  if ((schedule.type === 'CLASS' || schedule.recurrenceId) && days !== 0) {
    throw fieldError('endAt', '시작과 종료는 같은 날이어야 합니다.');
  }
  if (days + 1 > 366) throw fieldError('endAt', '일정은 최대 366일까지 등록할 수 있습니다.');
};

export const updateSchedules = async (id: string, body: UpdateScheduleRequest, scope: Scope) => {
  const schedule = await findSchedule(id);
  await checkUpdate(schedule, body);
  const targets = await findTargets(schedule, scope);
  const startAt = body.startAt ? new Date(body.startAt) : schedule.startAt;
  const endAt = body.endAt ? new Date(body.endAt) : schedule.endAt;
  const timeChanged = Boolean(body.startAt || body.endAt);
  if (timeChanged && scope === 'one') checkOneTime(schedule, startAt, endAt);
  if (timeChanged && kstTime(endAt) <= kstTime(startAt) && scope === 'following') {
    throw fieldError('endAt', '종료 시각은 시작 시각보다 늦어야 합니다.');
  }

  const set = {
    ...(body.type ? { type: body.type } : {}),
    ...(body.title && schedule.type !== 'LEAVE' ? { title: body.title } : {}),
    ...(body.adminUserId ? { adminUserId: toObjectId(body.adminUserId) } : {}),
    ...(body.canceled === true ? { canceledAt: new Date() } : {}),
  };
  const unset = body.canceled === false ? { $unset: { canceledAt: 1 } } : {};
  // "이후 모두"는 시각(HH:mm)만 각 일정의 날짜에 맞춰 적용한다
  const timesFor = (target: ScheduleRecord) => {
    if (!timeChanged) return {};
    if (scope === 'one') return { startAt, endAt };
    const date = utcToKstDate(target.startAt);
    return { startAt: atKst(date, kstTime(startAt)), endAt: atKst(date, kstTime(endAt)) };
  };
  await Schedule.bulkWrite(
    targets.map((target) => ({
      updateOne: {
        filter: { _id: target._id },
        update: { $set: { ...set, ...timesFor(target) }, ...unset },
      },
    })),
  );
  return { updatedCount: targets.length };
};

/** 출결 기록이 있는 일정이 하나라도 있으면 아무것도 지우지 않는다(04번, 2026-12-17) */
export const deleteSchedules = async (id: string, scope: Scope) => {
  const schedule = await findSchedule(id);
  const ids = (await findTargets(schedule, scope)).map((target) => target._id);
  if (await Attendance.exists({ scheduleId: { $in: ids } })) {
    throw new ApiError(
      409,
      'SCHEDULE_HAS_ATTENDANCE',
      '출결 기록이 있는 일정은 삭제할 수 없습니다. 휴강으로 처리해 주세요.',
    );
  }
  const { deletedCount } = await Schedule.deleteMany({ _id: { $in: ids } });
  return { deletedCount };
};
