import 'server-only';

import { ApiError, apiErrors } from '@repo/api';
import { Assignment, AssignmentSubmission, connectDB, Student, type AssignmentDoc } from '@repo/db';

import type {
  AssignmentRequest,
  Assignment as AssignmentResponse,
} from '@/lib/schema/cohort-detail';
import { findCohort } from '@/lib/server/cohorts';

import { insertNextRound } from './insert-next-round';

export type AssignmentRecord = AssignmentDoc & { _id: AssignmentDoc['cohortId'] };

export const findAssignment = async (id: string) => {
  await connectDB();
  const assignment = await Assignment.findById(id).lean<AssignmentRecord>();
  if (!assignment) throw apiErrors.notFound();
  return assignment;
};

/** 감사 로그 문구의 앞부분. 예: "FE 16기 1차 과제" (20번) */
export const getAssignmentLabel = async ({ cohortId, round }: AssignmentRecord) =>
  `${(await findCohort(String(cohortId))).name} ${round}차 과제`;

/** 한 기수의 과제들 → 응답 모양. 제출 수와 수강생 수는 DROPPED를 뺀다 */
const toAssignments = async (
  cohortId: AssignmentDoc['cohortId'],
  docs: AssignmentRecord[],
): Promise<AssignmentResponse[]> => {
  const [students, submissions] = await Promise.all([
    Student.find({ cohortId, status: { $ne: 'DROPPED' } }, { _id: 1 }).lean(),
    AssignmentSubmission.find(
      { assignmentId: { $in: docs.map((doc) => doc._id) } },
      { assignmentId: 1, studentId: 1 },
    ).lean(),
  ]);
  const studentIds = new Set(students.map((student) => String(student._id)));
  const valid = submissions.filter(({ studentId }) => studentIds.has(String(studentId)));
  return docs.map((doc) => ({
    id: String(doc._id),
    round: doc.round,
    title: doc.title,
    description: doc.description,
    dueAt: doc.dueAt.toISOString(),
    submittedCount: valid.filter((item) => String(item.assignmentId) === String(doc._id)).length,
    studentCount: studentIds.size,
  }));
};

/** GET /api/cohorts/[id]/assignments. 차수 순 */
export const listAssignments = async (cohortId: string) => {
  const cohort = await findCohort(cohortId);
  const docs = await Assignment.find({ cohortId }).sort({ round: 1 }).lean<AssignmentRecord[]>();
  return toAssignments(cohort._id, docs);
};

const withLabel = async (doc: AssignmentRecord) => {
  const [[data], label] = await Promise.all([
    toAssignments(doc.cohortId, [doc]),
    getAssignmentLabel(doc),
  ]);
  return { data: data!, label };
};

export const createAssignment = async (cohortId: string, body: AssignmentRequest) => {
  await findCohort(cohortId);
  const round = await insertNextRound(
    () => Assignment.findOne({ cohortId }, { round: 1 }).sort({ round: -1 }).lean(),
    (next) => Assignment.create({ ...body, cohortId, round: next }),
  );
  const doc = await Assignment.findOne({ cohortId, round }).lean<AssignmentRecord>();
  return withLabel(doc!);
};

export const updateAssignment = async (id: string, body: AssignmentRequest) => {
  await connectDB();
  const doc = await Assignment.findByIdAndUpdate(
    id,
    { $set: body },
    { new: true },
  ).lean<AssignmentRecord>();
  if (!doc) throw apiErrors.notFound();
  return withLabel(doc);
};

/** 하차한 수강생의 제출만 남아 있어도 막는다 (19번, 2026-12-17) */
export const deleteAssignment = async (id: string) => {
  const assignment = await findAssignment(id);
  if (await AssignmentSubmission.exists({ assignmentId: id })) {
    throw new ApiError(
      409,
      'ASSIGNMENT_HAS_SUBMISSIONS',
      '제출 기록이 있는 과제는 삭제할 수 없습니다.',
    );
  }
  // shortcut: 확인 직후 다른 관리자가 제출을 체크하면 제출 문서만 남는다(화면·계산에는 안 나옴), 2차 수강생 제출 때 트랜잭션으로
  await Assignment.deleteOne({ _id: id });
  return { label: await getAssignmentLabel(assignment) };
};
