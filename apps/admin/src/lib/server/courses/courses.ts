import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Cohort, connectDB, Course, type CourseDoc } from '@repo/db';

import type { AdminCourse, CreateCourseRequest, UpdateCourseRequest } from '@/lib/schema/courses';
import { commitUpload, publicUrl, removeObjects } from '@/lib/storage';

type CourseRecord = CourseDoc & { _id: unknown; createdAt: Date };

const toAdminCourse = (course: CourseRecord, cohortCount: number): AdminCourse => ({
  id: String(course._id),
  code: course.code,
  name: course.name,
  slug: course.slug,
  templateKey: course.templateKey,
  summary: course.summary,
  thumbnailUrl: publicUrl(course.thumbnailKey),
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

/** 새 썸네일은 temp/만 받아 cms/courses/로 옮긴다(12번, 강사 이미지와 같은 방식) */
const commitThumbnail = async (key: string) => {
  if (!key.startsWith('temp/')) {
    throw new ApiError(400, 'INVALID_UPLOAD', '파일 업로드가 만료되었습니다. 다시 올려 주세요.');
  }
  return commitUpload(key, 'COURSE_THUMBNAIL');
};

/** order는 맨 뒤 */
export const createCourse = async (body: CreateCourseRequest) => {
  await connectDB();
  const last = await Course.findOne().sort({ order: -1 }).lean<CourseRecord>();
  const thumbnailKey = await commitThumbnail(body.thumbnailKey);
  try {
    const created = await Course.create({
      ...body,
      thumbnailKey,
      order: last ? last.order + 1 : 0,
    });
    return toAdminCourse(created.toObject() as CourseRecord, 0);
  } catch (error) {
    // 저장하지 못한 과정의 썸네일은 남기지 않는다
    await removeObjects([thumbnailKey]);
    throw toTakenError(error);
  }
};

/** 썸네일을 바꾸면 저장한 뒤 이전 파일을 지운다(12번) */
export const updateCourse = async (id: string, body: UpdateCourseRequest) => {
  await connectDB();
  const current = await Course.findById(id).lean<CourseRecord>();
  if (!current) throw apiErrors.notFound();
  const changed = body.thumbnailKey !== undefined && body.thumbnailKey !== current.thumbnailKey;
  const thumbnailKey = changed ? await commitThumbnail(body.thumbnailKey!) : current.thumbnailKey;
  let updated: CourseRecord | null;
  try {
    updated = await Course.findByIdAndUpdate(
      id,
      { $set: { ...body, thumbnailKey } },
      { new: true },
    ).lean<CourseRecord>();
  } catch (error) {
    if (changed) await removeObjects([thumbnailKey]);
    throw toTakenError(error);
  }
  if (!updated) throw apiErrors.notFound();
  if (changed) await removeObjects([current.thumbnailKey]);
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
