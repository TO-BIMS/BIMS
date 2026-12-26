import { axiosInstance } from '@/api/core';
import type {
  Assignment,
  AssignmentRequest,
  AssignmentSubmissionRow,
  SubmissionFileUrlResponse,
} from '@/lib/schema/cohort-detail';

/** GET /api/cohorts/[id]/assignments (19번). 차수 순 */
export const getAssignments = async (cohortId: string): Promise<Assignment[]> => {
  const response = await axiosInstance.get<{ data: Assignment[] }>(
    `/cohorts/${cohortId}/assignments`,
  );
  return response.data.data;
};

/** POST /api/cohorts/[id]/assignments (19번). 차수는 서버가 매긴다 */
export const createAssignment = async (
  cohortId: string,
  request: AssignmentRequest,
): Promise<Assignment> => {
  const response = await axiosInstance.post<{ data: Assignment }>(
    `/cohorts/${cohortId}/assignments`,
    request,
  );
  return response.data.data;
};

/** PATCH /api/assignments/[id] (19번) */
export const updateAssignment = async (
  id: string,
  request: AssignmentRequest,
): Promise<Assignment> => {
  const response = await axiosInstance.patch<{ data: Assignment }>(`/assignments/${id}`, request);
  return response.data.data;
};

/** DELETE /api/assignments/[id] (19번) */
export const deleteAssignment = async (id: string): Promise<void> => {
  await axiosInstance.delete(`/assignments/${id}`);
};

/** GET /api/assignments/[id]/submissions (19번). 하차를 뺀 전원, 이름순 */
export const getSubmissions = async (assignmentId: string): Promise<AssignmentSubmissionRow[]> => {
  const response = await axiosInstance.get<{ data: AssignmentSubmissionRow[] }>(
    `/assignments/${assignmentId}/submissions`,
  );
  return response.data.data;
};

/** PUT /api/assignments/[id]/submissions/[studentId] (19번) */
export const updateSubmission = async (
  assignmentId: string,
  studentId: string,
  submitted: boolean,
): Promise<AssignmentSubmissionRow> => {
  const response = await axiosInstance.put<{ data: AssignmentSubmissionRow }>(
    `/assignments/${assignmentId}/submissions/${studentId}`,
    { submitted },
  );
  return response.data.data;
};

/** GET /api/assignments/[id]/submissions/[studentId]/file (19번). 5분짜리 다운로드 주소 */
export const getSubmissionFileUrl = async (
  assignmentId: string,
  studentId: string,
): Promise<SubmissionFileUrlResponse> => {
  const response = await axiosInstance.get<{ data: SubmissionFileUrlResponse }>(
    `/assignments/${assignmentId}/submissions/${studentId}/file`,
  );
  return response.data.data;
};
