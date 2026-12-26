import { axiosInstance } from '@/api/core';
import type {
  AdminInquiryDetail,
  AdminInquiryPage,
  InquiryListQuery,
  ReplyInquiryRequest,
  ReplyInquiryResponse,
  UpdateInquiryStatusRequest,
} from '@/lib/schema/inquiries';

/** GET /api/inquiries?type=&courseId=&status=&q=&page= (11번, 접수일 내림차순) */
export const getInquiries = async (query: InquiryListQuery): Promise<AdminInquiryPage> => {
  const response = await axiosInstance.get<AdminInquiryPage>('/inquiries', { params: query });
  return response.data;
};

/** GET /api/inquiries/[id] (11번) */
export const getInquiry = async (inquiryId: string): Promise<AdminInquiryDetail> => {
  const response = await axiosInstance.get<{ data: AdminInquiryDetail }>(`/inquiries/${inquiryId}`);
  return response.data.data;
};

/** PATCH /api/inquiries/[id] (11번). 이미 같은 상태면 409 SAME_STATUS */
export const updateInquiryStatus = async (
  inquiryId: string,
  request: UpdateInquiryStatusRequest,
): Promise<AdminInquiryDetail> => {
  const response = await axiosInstance.patch<{ data: AdminInquiryDetail }>(
    `/inquiries/${inquiryId}`,
    request,
  );
  return response.data.data;
};

/** POST /api/inquiries/[id]/reply (11번). 메일이 나간 뒤에만 저장된다. 이미 답변했으면 409 ALREADY_REPLIED */
export const replyInquiry = async (
  inquiryId: string,
  request: ReplyInquiryRequest,
): Promise<ReplyInquiryResponse> => {
  const response = await axiosInstance.post<{ data: ReplyInquiryResponse }>(
    `/inquiries/${inquiryId}/reply`,
    request,
  );
  return response.data.data;
};
