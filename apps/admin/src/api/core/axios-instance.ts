import type { ErrorResponse } from '@repo/db/schemas';
import axios, { AxiosError } from 'axios';

// 서버 에러 응답 형식 (00번 "API 응답 형식", 공용 스키마 errorResponseSchema)
export type ApiErrorBody = ErrorResponse;

// 화면에서 다루기 쉬운 에러 객체. status가 0이면 네트워크 오류다.
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;
  /** 429 RATE_LIMITED에서 다시 시도할 수 있을 때까지 남은 초 (00번) */
  readonly retryAfterSec?: number;

  constructor(status: number, body: ApiErrorBody['error']) {
    super(body.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.fields = body.fields;
    this.retryAfterSec = body.retryAfterSec;
  }
}

const isApiErrorBody = (data: unknown): data is ApiErrorBody =>
  typeof data === 'object' &&
  data !== null &&
  'error' in data &&
  typeof (data as ApiErrorBody).error?.code === 'string';

/** 파일 요청(responseType: 'blob')은 실패 본문도 Blob으로 온다. JSON이 아니면 그대로 둔다 */
const readErrorData = async (data: unknown): Promise<unknown> => {
  if (!(data instanceof Blob)) return data;
  try {
    return JSON.parse(await data.text());
  } catch {
    return data;
  }
};

/** 본문의 retryAfterSec는 0 이상의 정수일 때만 쓴다. 이상한 값이면 버리고 나머지 에러는 그대로 살린다 */
const pickRetryAfterSec = (value: unknown): number | undefined =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : undefined;

// 같은 출처의 Route Handler(/api)만 호출한다. 인증은 쿠키로 처리하므로 Authorization 헤더를 쓰지 않는다.
export const axiosInstance = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const data = await readErrorData(error.response?.data);

    if (isApiErrorBody(data)) {
      return Promise.reject(
        new ApiError(status, {
          ...data.error,
          retryAfterSec: pickRetryAfterSec(data.error.retryAfterSec),
        }),
      );
    }

    return Promise.reject(
      new ApiError(status, {
        code: status === 0 ? 'NETWORK_ERROR' : 'INTERNAL',
        message:
          status === 0
            ? '네트워크 연결을 확인해 주세요.'
            : '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.',
      }),
    );
  },
);
