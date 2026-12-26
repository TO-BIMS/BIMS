import 'server-only';

import { randomBytes } from 'node:crypto';

import { ApiError, apiErrors } from '@repo/api';
import { Cohort, CohortQr, connectDB, Course, getMongoDb, Schedule, toObjectId } from '@repo/db';
import {
  IMAGE_RATIO_MISMATCH_MESSAGE,
  IMAGE_RATIO_TOLERANCE_PERCENT,
  INSTRUCTOR_IMAGE_RATIOS,
} from '@repo/db/constants';
import { getCohortStatus, isWithinRatio, kstDateToUtc, utcToKstDate } from '@repo/utils';

import type { AdminContext } from '@/lib/auth';
import type { CohortRequest, UpdateCohortRequest } from '@/lib/schema/cohorts';
import { checkUpload, moveUpload, removeObjects } from '@/lib/storage';
import { buildClassSchedules } from '@/lib/utils/schedules';

import { findCohort, type CohortRecord } from './cohorts';

type CohortFields = UpdateCohortRequest;

const DAY_MS = 24 * 60 * 60 * 1000;
const numberTaken = () => new ApiError(409, 'COHORT_NUMBER_TAKEN', '이미 있는 기수 번호입니다.');

/** 종료된 기수(existing은 findCohort의 결과)의 수정과, 저장하면 종료가 되는 요청은 super_admin만 */
// SPEC: 04 PM 결정(2026-12-24) 수료일을 지난 날짜로 저장하는 것도 종료로 본다
const checkEndPermission = (
  role: AdminContext['role'],
  body: CohortFields,
  existing?: CohortRecord,
) => {
  if (role === 'super_admin') return;
  const saved = { status: body.status, endDate: kstDateToUtc(body.endDate) };
  if (existing?.status === 'ENDED' || getCohortStatus(saved, new Date()) === 'ENDED') {
    throw new ApiError(
      403,
      'FORBIDDEN',
      '기수 종료와 종료된 기수의 수정은 super_admin만 할 수 있습니다.',
    );
  }
};

/** 담당자: 새로 고른 계정만 활성·역할을 확인한다. 이미 저장돼 있던 담당자는 통과(04번) */
const checkStaff = async (body: CohortFields, existing?: CohortRecord) => {
  const groups = [
    {
      ids: body.classManagerIds,
      kept: existing?.classManagerIds ?? [],
      role: 'manager',
      field: 'classManagerIds',
      message: '담당 클래스 매니저를 다시 선택해 주세요.',
    },
    {
      ids: body.adminIds,
      kept: existing?.adminIds ?? [],
      role: 'admin',
      field: 'adminIds',
      message: '담당 관리자를 다시 선택해 주세요.',
    },
  ];
  for (const group of groups) {
    const kept = group.kept.map(String);
    const fresh = group.ids.filter((id) => !kept.includes(id));
    if (fresh.length === 0) continue;
    const valid = await getMongoDb()
      .collection('admin_user')
      .countDocuments({
        _id: { $in: fresh.map(toObjectId) },
        role: group.role,
        banned: { $ne: true },
        deletedAt: null,
      });
    if (valid !== fresh.length) throw apiErrors.validation({ [group.field]: group.message });
  }
};

const ratioMismatch = () => new ApiError(400, 'IMAGE_RATIO_MISMATCH', IMAGE_RATIO_MISMATCH_MESSAGE);

/** 강사 이미지: 새 이미지는 temp/만 받아 정식 경로로 옮긴다(12번). 옮기기 전에 모두 검사한다 */
const saveInstructors = async (body: CohortFields, existingKeys: string[] = []) => {
  // 같은 이미지를 두 강사가 써도 한 번만 옮긴다
  const keys = [...new Set(body.instructors.map((instructor) => instructor.imageKey))];
  const newKeys = keys.filter((key) => !existingKeys.includes(key));
  if (newKeys.some((key) => !key.startsWith('temp/'))) {
    throw new ApiError(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.');
  }
  // SPEC: 12 저장된 이미지의 비율은 DB에 없으므로, 남긴 채 1명 ↔ 2명 이상으로 바뀌면 거부한다 (2026-12-21 PM 결정)
  const isSingle = body.instructors.length === 1;
  const keepsImage = newKeys.length < keys.length;
  if (keepsImage && isSingle !== (existingKeys.length === 1)) throw ratioMismatch();

  const ratio = isSingle ? INSTRUCTOR_IMAGE_RATIOS.single : INSTRUCTOR_IMAGE_RATIOS.multiple;
  const contentTypes: Record<string, string> = {};
  for (const key of newKeys) {
    const { contentType, dimensions } = await checkUpload(key, 'INSTRUCTOR');
    if (!dimensions || !isWithinRatio(dimensions, ratio, IMAGE_RATIO_TOLERANCE_PERCENT)) {
      throw ratioMismatch();
    }
    contentTypes[key] = contentType;
  }
  const keyMap: Record<string, string> = {};
  for (const [key, contentType] of Object.entries(contentTypes)) {
    keyMap[key] = await moveUpload(key, 'INSTRUCTOR', contentType);
  }
  return body.instructors.map((instructor, order) => ({
    name: instructor.name,
    imageKey: keyMap[instructor.imageKey] ?? instructor.imageKey,
    order,
  }));
};

const toCohortSet = (
  body: CohortFields,
  instructors: Awaited<ReturnType<typeof saveInstructors>>,
) => ({
  number: body.number,
  name: body.name,
  capacity: body.capacity,
  recruitStartAt: new Date(body.recruitStartAt),
  recruitEndAt: new Date(body.recruitEndAt),
  startDate: kstDateToUtc(body.startDate),
  endDate: kstDateToUtc(body.endDate),
  status: body.status,
  classTime: body.classTime,
  instructors,
  classManagerIds: body.classManagerIds.map(toObjectId),
  adminIds: body.adminIds.map(toObjectId),
  options: body.options,
});

const isDuplicateKey = (error: unknown) => (error as { code?: number }).code === 11000;

/** 기수 생성: 기수, 출결 QR(08번), 자동 수업 일정을 한 트랜잭션으로 만든다 */
export const createCohort = async (body: CohortRequest, role: AdminContext['role']) => {
  checkEndPermission(role, body);
  const mongoose = await connectDB();
  if (!(await Course.exists({ _id: body.courseId }))) {
    throw apiErrors.validation({ courseId: '존재하지 않는 과정입니다.' });
  }
  if (await Cohort.exists({ courseId: body.courseId, number: body.number })) throw numberTaken();
  await checkStaff(body);
  const instructors = await saveInstructors(body);

  const cohortId = new mongoose.Types.ObjectId();
  const recurrenceId = new mongoose.Types.ObjectId();
  const schedules = buildClassSchedules({
    title: `${body.name} 정규 수업`,
    from: body.startDate,
    to: body.endDate,
    classTime: body.classTime,
    now: new Date(),
  }).map((schedule) => ({ ...schedule, cohortId, recurrenceId }));
  try {
    await mongoose.connection.transaction(async (session) => {
      const cohort = { _id: cohortId, courseId: body.courseId, ...toCohortSet(body, instructors) };
      await Cohort.create([cohort], { session });
      // 출결 QR 토큰은 추측할 수 없어야 한다(08번)
      await CohortQr.create([{ cohortId, token: randomBytes(24).toString('base64url') }], {
        session,
      });
      await Schedule.insertMany(schedules, { session });
    });
  } catch (error) {
    throw isDuplicateKey(error) ? numberTaken() : error;
  }
  return findCohort(String(cohortId));
};

const classPlanChanged = (body: CohortFields, cohort: CohortRecord) =>
  body.startDate !== utcToKstDate(cohort.startDate) ||
  body.endDate !== utcToKstDate(cohort.endDate) ||
  body.classTime.start !== cohort.classTime.start ||
  body.classTime.end !== cohort.classTime.end ||
  body.classTime.days.join() !== cohort.classTime.days.join();

/** 기수 수정(전체 교체). 기간·요일·시간이 바뀌면 내일부터의 AUTO 수업만 다시 만든다 */
export const updateCohort = async (
  id: string,
  body: UpdateCohortRequest,
  role: AdminContext['role'],
) => {
  const cohort = await findCohort(id);
  checkEndPermission(role, body, cohort);
  const optionsChanged =
    body.options.portfolio !== cohort.options.portfolio ||
    body.options.essay !== cohort.options.essay;
  if (cohort.optionsLockedAt && optionsChanged) {
    throw new ApiError(409, 'OPTIONS_LOCKED', '신청이 들어온 뒤에는 모집 옵션을 바꿀 수 없습니다.');
  }
  const sameNumber = { courseId: cohort.courseId, number: body.number, _id: { $ne: cohort._id } };
  if (await Cohort.exists(sameNumber)) throw numberTaken();
  await checkStaff(body, cohort);
  const oldKeys = cohort.instructors.map((instructor) => instructor.imageKey);
  const instructors = await saveInstructors(body, oldKeys);

  const mongoose = await connectDB();
  try {
    await mongoose.connection.transaction(async (session) => {
      await Cohort.updateOne({ _id: id }, { $set: toCohortSet(body, instructors) }, { session });
      if (!classPlanChanged(body, cohort)) return;
      const now = new Date();
      // 내일(KST)부터 지우고, 내일과 개강일 중 늦은 날부터 만든다 (04번, 2026-12-17)
      const tomorrow = utcToKstDate(new Date(now.getTime() + DAY_MS));
      const from = tomorrow > body.startDate ? tomorrow : body.startDate;
      const auto = { cohortId: cohort._id, source: 'AUTO' as const };
      // 지난 일정과 같은 묶음으로 남겨 "이후 모두" 수정·삭제가 이어지게 한다
      const last = await Schedule.findOne(auto, { recurrenceId: 1 }).session(session).lean();
      const recurrenceId = last?.recurrenceId ?? new mongoose.Types.ObjectId();
      await Schedule.deleteMany(
        { ...auto, startAt: { $gte: kstDateToUtc(tomorrow) } },
        { session },
      );
      const schedules = buildClassSchedules({
        title: `${body.name} 정규 수업`,
        from,
        to: body.endDate,
        classTime: body.classTime,
        now,
      }).map((schedule) => ({ ...schedule, cohortId: cohort._id, recurrenceId }));
      await Schedule.insertMany(schedules, { session });
    });
  } catch (error) {
    throw isDuplicateKey(error) ? numberTaken() : error;
  }
  const newKeys = instructors.map((instructor) => instructor.imageKey);
  await removeObjects(oldKeys.filter((key) => !newKeys.includes(key)));
  return findCohort(id);
};
