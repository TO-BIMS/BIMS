import { axiosInstance } from '@/api/core';
import type {
  AcceptApplicationResponse,
  AdminApplicationDetail,
  AdminApplicationPage,
  ApplicationListQuery,
  CancelAcceptanceRequest,
  CancelAcceptanceResponse,
  PortfolioUrlResponse,
  RejectApplicationResponse,
} from '@/lib/schema/applications';
import type { SendInviteResponse } from '@/lib/schema/invites';

/** GET /api/applications?cohortId=&status=&q=&page= (05번 admin, 신청일 내림차순) */
export const getApplications = async (
  query: ApplicationListQuery,
): Promise<AdminApplicationPage> => {
  const response = await axiosInstance.get<AdminApplicationPage>('/applications', {
    params: query,
  });
  return response.data;
};

export const getApplication = async (id: string): Promise<AdminApplicationDetail> => {
  const response = await axiosInstance.get<{ data: AdminApplicationDetail }>(`/applications/${id}`);
  return response.data.data;
};

/** 접수 → 검토 중. 메일은 보내지 않는다 */
export const reviewApplication = async (id: string): Promise<AdminApplicationDetail> => {
  const response = await axiosInstance.post<{ data: AdminApplicationDetail }>(
    `/applications/${id}/review`,
  );
  return response.data.data;
};

/** 5분짜리 다운로드 주소. 처리된 신청은 410 */
export const getPortfolioUrl = async (id: string): Promise<PortfolioUrlResponse> => {
  const response = await axiosInstance.get<{ data: PortfolioUrlResponse }>(
    `/applications/${id}/portfolio`,
  );
  return response.data.data;
};

/** 처리 직후 자동 삭제에 실패한 파일을 다시 지운다. 또 실패해도 200이고 state가 AVAILABLE이다 */
export const deletePortfolio = async (id: string): Promise<AdminApplicationDetail> => {
  const response = await axiosInstance.delete<{ data: AdminApplicationDetail }>(
    `/applications/${id}/portfolio`,
  );
  return response.data.data;
};

/** 승인: 확정 대기로 바꾸고 초대 코드 생성, 합격 메일. 메일 결과를 돌려준다 */
export const acceptApplication = async (id: string): Promise<AcceptApplicationResponse> => {
  const response = await axiosInstance.post<{ data: AcceptApplicationResponse }>(
    `/applications/${id}/accept`,
  );
  return response.data.data;
};

/** 불합격 확정. 메일 결과를 돌려준다 */
export const rejectApplication = async (id: string): Promise<RejectApplicationResponse> => {
  const response = await axiosInstance.post<{ data: RejectApplicationResponse }>(
    `/applications/${id}/reject`,
  );
  return response.data.data;
};

/** 새 초대 링크를 만들어 다시 보낸다. 이전 링크는 쓸 수 없게 된다. 확정 대기가 아니면 409 */
export const resendInvite = async (id: string): Promise<SendInviteResponse> => {
  const response = await axiosInstance.post<{ data: SendInviteResponse }>(
    `/applications/${id}/invite`,
  );
  return response.data.data;
};

/** 합격 취소. 확정 대기가 아니면 409 */
export const cancelAcceptance = async (
  id: string,
  body: CancelAcceptanceRequest,
): Promise<CancelAcceptanceResponse> => {
  const response = await axiosInstance.post<{ data: CancelAcceptanceResponse }>(
    `/applications/${id}/cancel`,
    body,
  );
  return response.data.data;
};
