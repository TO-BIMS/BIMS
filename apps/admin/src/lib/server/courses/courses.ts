import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Cohort, connectDB, Course, type CourseDoc } from '@repo/db';

import type { AdminCourse, CreateCourseRequest, UpdateCourseRequest } from '@/lib/schema/courses';

type CourseRecord = CourseDoc & { _id: unknown; createdAt: Date };

const toAdminCourse = (course: CourseRecord, cohortCount: number): AdminCourse => ({
  id: String(course._id),
  code: course.code,
  name: course.name,
  slug: course.slug,
  templateKey: course.templateKey,
  summary: course.summary,
  order: course.order,
  isVisible: course.isVisible,
  cohortCount,
  createdAt: course.createdAt.toISOString(),
});

/** slug·code unique 인덱스 위반 → 409. 동시에 같은 값을 보내도 인덱스가 막는다 */
const toTakenError = (error: unknown) => {
  const { code, keyPattern } = error as { code?: number; keyPattern?: Record<string, number> };
  if (code !== 11000) return error;
  if (keyPattern?.slug) return new ApiError(409, 'SLUG_TAKEN', '이미 사용 중인 주소입니다.');
  if (keyPattern?.code) return new ApiError(409, 'CODE_TAKEN', '이미 사용 중인 과정 코드입니다.');
  return error;
};

const countCohorts = async (courseIds: unknown[]) => {
  const rows = await Cohort.aggregate<{ _id: unknown; count: number }>([
    { $match: { courseId: { $in: courseIds } } },
    { $group: { _id: '$courseId', count: { $sum: 1 } } },
  ]);
  return new Map(rows.map((row) => [String(row._id), row.count]));
};

const toResponse = async (course: CourseRecord) => {
  const counts = await countCohorts([course._id]);
  return toAdminCourse(course, counts.get(String(course._id)) ?? 0);
};

/** order 순 */
export const listAdminCourses = async () => {
  await connectDB();
  const courses = await Course.find().sort({ order: 1, _id: 1 }).lean<CourseRecord[]>();
  const counts = await countCohorts(courses.map((course) => course._id));
  return courses.map((course) => toAdminCourse(course, counts.get(String(course._id)) ?? 0));
};

/** order는 맨 뒤 */
export const createCourse = async (body: CreateCourseRequest) => {
  await connectDB();
  const last = await Course.findOne().sort({ order: -1 }).lean<CourseRecord>();
  try {
    const created = await Course.create({ ...body, order: last ? last.order + 1 : 0 });
    return toAdminCourse(created.toObject() as CourseRecord, 0);
  } catch (error) {
    throw toTakenError(error);
  }
};

export const updateCourse = async (id: string, body: UpdateCourseRequest) => {
  await connectDB();
  let updated: CourseRecord | null;
  try {
    updated = await Course.findByIdAndUpdate(
      id,
      { $set: body },
      { new: true },
    ).lean<CourseRecord>();
  } catch (error) {
    throw toTakenError(error);
  }
  if (!updated) throw apiErrors.notFound();
  return toResponse(updated);
};

/** 기수가 있는 과정은 지우지 않는다(비공개로 바꿀 수 있다) */
export const deleteCourse = async (id: string) => {
  await connectDB();
  if (!(await Course.exists({ _id: id }))) throw apiErrors.notFound();
  if (await Cohort.exists({ courseId: id })) {
    throw new ApiError(
      409,
      'COURSE_HAS_COHORTS',
      '기수가 있는 과정은 삭제할 수 없습니다. 비공개로 전환할 수 있습니다',
    );
  }
  await Course.deleteOne({ _id: id });
};
