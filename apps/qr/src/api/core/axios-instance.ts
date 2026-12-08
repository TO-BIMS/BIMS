import axios, { AxiosError } from 'axios';

// 서버 에러 응답 형식 (docs/specs/00-conventions.md)
export type ApiErrorBody = {
  error: {
    code: string;
    message: string;
    fields?: Record<string, string>;
  };
};

// 화면에서 다루기 쉬운 에러 객체. status가 0이면 네트워크 오류다.
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fields?: Record<string, string>;

  constructor(status: number, body: ApiErrorBody['error']) {
    super(body.message);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.fields = body.fields;
  }
}

const isApiErrorBody = (data: unknown): data is ApiErrorBody =>
  typeof data === 'object' &&
  data !== null &&
  'error' in data &&
  typeof (data as ApiErrorBody).error?.code === 'string';

// 같은 출처의 Route Handler(/api)만 호출한다. 인증은 쿠키로 처리하므로 Authorization 헤더를 쓰지 않는다.
export const axiosInstance = axios.create({
  baseURL: '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status ?? 0;
    const data = error.response?.data;

    if (isApiErrorBody(data)) {
      return Promise.reject(new ApiError(status, data.error));
    }

    return Promise.reject(
      new ApiError(status, {
        code: status === 0 ? 'NETWORK_ERROR' : 'INTERNAL',
        message:
          status === 0
            ? '네트워크 연결을 확인해 주세요.'
            : '일시적인 오류가 발생했어요. 잠시 후 다시 시도해 주세요.',
      }),
    );
  },
);
