import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { AssignmentSubmission, connectDB, Student, type AssignmentSubmissionDoc } from '@repo/db';

import type {
  AssignmentSubmissionRow,
  SubmissionFileUrlResponse,
} from '@/lib/schema/cohort-detail';
import { findAdminNames } from '@/lib/server/admin-users';
import { createDownloadUrl } from '@/lib/storage';

import { findAssignment, getAssignmentLabel } from './assignments';

const DOWNLOAD_URL_MS = 5 * 60 * 1000;

type RowStudent = { _id: AssignmentSubmissionDoc['studentId']; name: string };

const toRow = (
  student: RowStudent,
  submission: AssignmentSubmissionDoc | null,
  adminNames: Map<string, string>,
): AssignmentSubmissionRow => ({
  studentId: String(student._id),
  studentName: student.name,
  submitted: Boolean(submission),
  submittedAt: submission?.submittedAt.toISOString() ?? null,
  source: submission?.source ?? null,
  checkedBy: submission?.checkedBy
    ? {
        id: String(submission.checkedBy),
        name: adminNames.get(String(submission.checkedBy))!,
      }
    : null,
  file: submission?.file
    ? { fileName: submission.file.fileName, size: submission.file.size }
    : null,
});

/** GET /api/assignments/[id]/submissions. DROPPED를 뺀 전원, 이름순 */
export const listSubmissions = async (assignmentId: string) => {
  const { cohortId } = await findAssignment(assignmentId);
  const [students, submissions] = await Promise.all([
    Student.find({ cohortId, status: { $ne: 'DROPPED' } }, { name: 1 })
      .sort({ name: 1, _id: 1 })
      .lean<RowStudent[]>(),
    AssignmentSubmission.find({ assignmentId }).lean<AssignmentSubmissionDoc[]>(),
  ]);
  const adminNames = await findAdminNames(submissions.map((item) => item.checkedBy));
  const submissionOf = new Map(submissions.map((item) => [String(item.studentId), item]));
  return students.map((student) =>
    toRow(student, submissionOf.get(String(student._id)) ?? null, adminNames),
  );
};

/** 제출 체크·해제. 이미 체크돼 있으면 시각을 바꾸지 않고, 파일이 있는 제출은 해제하지 않는다 (19번) */
export const updateSubmission = async (
  assignmentId: string,
  studentId: string,
  submitted: boolean,
  adminId: string,
) => {
  const assignment = await findAssignment(assignmentId);
  const { cohortId } = assignment;
  const student = await Student.findOne(
    { _id: studentId, cohortId },
    { name: 1, status: 1 },
  ).lean();
  if (!student) throw apiErrors.notFound();
  if (student.status === 'DROPPED') {
    throw new ApiError(409, 'STUDENT_DROPPED', '하차한 수강생입니다.');
  }

  const key = { assignmentId, studentId };
  if (submitted) {
    await AssignmentSubmission.updateOne(
      key,
      { $setOnInsert: { cohortId, submittedAt: new Date(), source: 'ADMIN', checkedBy: adminId } },
      { upsert: true },
    );
  } else {
    await AssignmentSubmission.deleteOne({ ...key, 'file.key': { $exists: false } });
  }
  const saved = await AssignmentSubmission.findOne(key).lean<AssignmentSubmissionDoc>();
  if (!submitted && saved) {
    throw new ApiError(409, 'SUBMISSION_HAS_FILE', '제출 파일이 있어 해제할 수 없습니다.');
  }
  return {
    data: toRow(student, saved, await findAdminNames([saved?.checkedBy])),
    label: await getAssignmentLabel(assignment),
  };
};

/** 비공개 버킷 파일의 5분짜리 다운로드 주소. 제출이나 파일이 없으면 404 */
export const getSubmissionFileUrl = async (
  assignmentId: string,
  studentId: string,
): Promise<SubmissionFileUrlResponse> => {
  await connectDB();
  const submission = await AssignmentSubmission.findOne({ assignmentId, studentId }).lean();
  if (!submission?.file) throw apiErrors.notFound();
  const expiresAt = new Date(Date.now() + DOWNLOAD_URL_MS);
  return { url: await createDownloadUrl(submission.file.key), expiresAt: expiresAt.toISOString() };
};
