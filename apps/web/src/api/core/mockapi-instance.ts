import axios, { type AxiosError } from 'axios';

import { ApiError } from './axios-instance';

const toApiError = (status: number) => {
  if (status === 0)
    return new ApiError(0, { code: 'NETWORK_ERROR', message: '네트워크 연결을 확인해 주세요.' });
  if (status === 404)
    return new ApiError(404, { code: 'NOT_FOUND', message: '대상을 찾을 수 없습니다.' });
  if (status === 413) {
    return new ApiError(413, {
      code: 'PAYLOAD_TOO_LARGE',
      message: '글이 너무 큽니다. 이미지 수나 본문 길이를 줄여 주세요.',
    });
  }
  return new ApiError(status, {
    code: 'INTERNAL',
    message: '일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.',
  });
};

/**
 * SPEC: 10 MockAPI 단계 전용 axios 인스턴스. 실서버 Route Handler(/api/board/...)가 생기면
 * 요청 함수들이 axiosInstance를 쓰도록 바꾸고 이 파일은 지운다.
 * 에러는 axiosInstance와 같은 ApiError로 바꿔 화면이 한 가지 에러 타입만 다루게 한다.
 */
export const mockApiInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_MOCKAPI_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10_000,
});

mockApiInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => Promise.reject(toApiError(error.response?.status ?? 0)),
);
