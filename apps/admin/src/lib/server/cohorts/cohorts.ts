import 'server-only';

import { apiErrors } from '@repo/api';
import { Application, Cohort, connectDB, Course, Student, type CohortDoc } from '@repo/db';
import { getCohortStatus, getRecruitState, utcToKstDate } from '@repo/utils';
import { cache } from 'react';

import type { AdminContext } from '@/lib/auth';
import type { AdminCohortDetail, AdminCohortListItem } from '@/lib/schema/cohorts';
import { findAdminNames } from '@/lib/server/admin-users';
import { canAccess } from '@/lib/server/role-permissions';
import { publicUrl } from '@/lib/storage';

type ObjectId = CohortDoc['courseId'];
// 중첩 객체는 스키마 기본값으로 항상 있다
export type CohortRecord = CohortDoc & {
  _id: ObjectId;
  classTime: NonNullable<CohortDoc['classTime']>;
  options: NonNullable<CohortDoc['options']>;
};

type StudentCount = { _id: ObjectId; count: number };
type ApplicationCount = StudentCount & { accepted: number };

/** 기수 문서 → 목록 응답 모양. 신청 관리 권한이 없으면 신청 수는 null (04번·21번) */
const toListItems = async (
  cohorts: CohortRecord[],
  role: AdminContext['role'],
): Promise<AdminCohortListItem[]> => {
  const ids = cohorts.map((cohort) => cohort._id);
  const canViewApplications = await canAccess(role, 'APPLICATIONS');
  const [courses, students, applications] = await Promise.all([
    Course.find(
      { _id: { $in: cohorts.map((cohort) => cohort.courseId) } },
      { name: 1, code: 1 },
    ).lean(),
    Student.aggregate<StudentCount>([
      { $match: { cohortId: { $in: ids }, status: { $ne: 'DROPPED' } } },
      { $group: { _id: '$cohortId', count: { $sum: 1 } } },
    ]),
    Application.aggregate<ApplicationCount>([
      { $match: { cohortId: { $in: ids } } },
      {
        $group: {
          _id: '$cohortId',
          count: { $sum: 1 },
          accepted: { $sum: { $cond: [{ $in: ['$status', ['ACCEPTED', 'CONFIRMED']] }, 1, 0] } },
        },
      },
    ]),
  ]);
  const coursesById = new Map(courses.map((course) => [String(course._id), course]));
  const studentCounts = new Map(students.map((row) => [String(row._id), row.count]));
  const applicationCounts = new Map(applications.map((row) => [String(row._id), row]));
  const now = new Date();
  return cohorts.map((cohort) => {
    const id = String(cohort._id);
    const course = coursesById.get(String(cohort.courseId));
    return {
      id,
      courseId: String(cohort.courseId),
      courseName: course?.name ?? '',
      courseCode: course?.code ?? '',
      number: cohort.number,
      name: cohort.name,
      status: getCohortStatus(cohort, now),
      recruitState: getRecruitState(cohort, now),
      recruitStartAt: cohort.recruitStartAt.toISOString(),
      recruitEndAt: cohort.recruitEndAt.toISOString(),
      startDate: utcToKstDate(cohort.startDate),
      endDate: utcToKstDate(cohort.endDate),
      capacity: cohort.capacity,
      studentCount: studentCounts.get(id) ?? 0,
      applicationCount: canViewApplications ? (applicationCounts.get(id)?.count ?? 0) : null,
      acceptedCount: applicationCounts.get(id)?.accepted ?? 0,
      createdAt: cohort.createdAt.toISOString(),
    };
  });
};

/** 개강일 내림차순 */
export const listAdminCohorts = async (
  courseId: string | undefined,
  role: AdminContext['role'],
) => {
  await connectDB();
  const cohorts = await Cohort.find(courseId ? { courseId } : {})
    .sort({ startDate: -1, _id: -1 })
    .lean<CohortRecord[]>();
  return toListItems(cohorts, role);
};

/** status는 저장된 값이 아니라 수료일로 계산한 값이다 (04번 "자동 종료"). 요청 하나에 한 번만 조회한다 */
export const findCohort = cache(async (id: string) => {
  await connectDB();
  const cohort = await Cohort.findById(id).lean<CohortRecord>();
  if (!cohort) throw apiErrors.notFound();
  return { ...cohort, status: getCohortStatus(cohort, new Date()) };
});

export const toCohortDetail = async (
  cohort: CohortRecord,
  role: AdminContext['role'],
): Promise<AdminCohortDetail> => {
  const [[item], course, adminNames] = await Promise.all([
    toListItems([cohort], role),
    Course.findById(cohort.courseId, { slug: 1 }).lean(),
    findAdminNames([...cohort.classManagerIds, ...cohort.adminIds]),
  ]);
  // 관리자는 지워도 이름이 남으므로 항상 찾는다 (02번 "관리자 계정 삭제")
  const ref = (id: ObjectId) => ({ id: String(id), name: adminNames.get(String(id))! });
  const instructors = [...cohort.instructors].sort((a, b) => a.order - b.order);
  return {
    ...item!,
    classTime: {
      days: cohort.classTime.days,
      start: cohort.classTime.start,
      end: cohort.classTime.end,
    },
    instructors: instructors.map(({ name, imageKey }) => ({
      name,
      imageKey,
      imageUrl: publicUrl(imageKey),
    })),
    classManagers: cohort.classManagerIds.map(ref),
    admins: cohort.adminIds.map(ref),
    options: { portfolio: cohort.options.portfolio, essay: cohort.options.essay },
    optionsLockedAt: cohort.optionsLockedAt?.toISOString() ?? null,
    publicPath: `/courses/${course?.slug}/${cohort.number}`,
  };
};
