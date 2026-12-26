import { axiosInstance } from '@/api/core';
import type { SendInviteResponse } from '@/lib/schema/invites';
import type {
  AdminStudentDetail,
  ChangeStudentStatusRequest,
  CreateStudentMemoRequest,
  DropStudentRequest,
  UpdateStudentRequest,
} from '@/lib/schema/students';

/** 바뀐 값만 보낸다. phone이 null이면 지운다 */
export const updateStudent = async (
  id: string,
  body: UpdateStudentRequest,
): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.patch<{ data: AdminStudentDetail }>(`/students/${id}`, body);
  return response.data.data;
};

/** 재적·휴학·수료 사이의 변경. 하차한 수강생은 409 */
export const changeStudentStatus = async (
  id: string,
  body: ChangeStudentStatusRequest,
): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.post<{ data: AdminStudentDetail }>(
    `/students/${id}/status`,
    body,
  );
  return response.data.data;
};

export const dropStudent = async (
  id: string,
  body: DropStudentRequest,
): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.post<{ data: AdminStudentDetail }>(
    `/students/${id}/drop`,
    body,
  );
  return response.data.data;
};

/** 하차 복귀. 항상 재적으로 돌아간다 */
export const restoreStudent = async (id: string): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.post<{ data: AdminStudentDetail }>(
    `/students/${id}/restore`,
  );
  return response.data.data;
};

export const createStudentMemo = async (
  id: string,
  body: CreateStudentMemoRequest,
): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.post<{ data: AdminStudentDetail }>(
    `/students/${id}/memos`,
    body,
  );
  return response.data.data;
};

export const deleteStudentMemo = async (
  id: string,
  memoId: string,
): Promise<AdminStudentDetail> => {
  const response = await axiosInstance.delete<{ data: AdminStudentDetail }>(
    `/students/${id}/memos/${memoId}`,
  );
  return response.data.data;
};

/** 새 초대 링크를 만들어 다시 보낸다. 60초 안에 다시 부르면 429 */
export const resendStudentInvite = async (id: string): Promise<SendInviteResponse> => {
  const response = await axiosInstance.post<{ data: SendInviteResponse }>(`/students/${id}/invite`);
  return response.data.data;
};

export const unlinkStudent = async (id: string): Promise<void> => {
  await axiosInstance.post(`/students/${id}/unlink`);
};
