import {
  AxiosError,
  AxiosHeaders,
  type AxiosAdapter,
  type InternalAxiosRequestConfig,
} from 'axios';
import { describe, expect, it } from 'vitest';

import { ApiError, axiosInstance } from './axios-instance';

// 실제 요청 없이 응답 상태·본문만 돌려주는 가짜 어댑터
const respondWith =
  (status: number, data?: unknown): AxiosAdapter =>
  (config: InternalAxiosRequestConfig) => {
    if (status === 0) {
      return Promise.reject(new AxiosError('Network Error', 'ERR_NETWORK', config));
    }
    return Promise.reject(
      new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, undefined, {
        status,
        statusText: '',
        data,
        headers: new AxiosHeaders(),
        config,
      }),
    );
  };

const requestError = async (status: number, data?: unknown) => {
  try {
    await axiosInstance.get('/test', { adapter: respondWith(status, data) });
  } catch (error) {
    return error as ApiError;
  }
  throw new Error('요청이 실패해야 한다');
};

describe('axiosInstance 에러 변환', () => {
  it('429 RATE_LIMITED의 retryAfterSec를 담는다', async () => {
    const error = await requestError(429, {
      error: { code: 'RATE_LIMITED', message: '잠시 후 다시 시도해 주세요.', retryAfterSec: 300 },
    });
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 429,
      code: 'RATE_LIMITED',
      message: '잠시 후 다시 시도해 주세요.',
      retryAfterSec: 300,
    });
  });

  it('retryAfterSec가 없으면 undefined', async () => {
    const error = await requestError(429, {
      error: { code: 'RATE_LIMITED', message: '잠시 후 다시 시도해 주세요.' },
    });
    expect(error.code).toBe('RATE_LIMITED');
    expect(error.retryAfterSec).toBeUndefined();
  });

  it('retryAfterSec가 이상한 값이면 버리고 나머지 에러는 살린다', async () => {
    const error = await requestError(429, {
      error: { code: 'RATE_LIMITED', message: '잠시 후 다시 시도해 주세요.', retryAfterSec: '30' },
    });
    expect(error.code).toBe('RATE_LIMITED');
    expect(error.retryAfterSec).toBeUndefined();
  });

  it('400 VALIDATION_ERROR의 fields를 담는다', async () => {
    const error = await requestError(400, {
      error: {
        code: 'VALIDATION_ERROR',
        message: '입력을 확인해 주세요.',
        fields: { name: '필수' },
      },
    });
    expect(error).toMatchObject({ status: 400, fields: { name: '필수' } });
  });

  it('에러 형식이 아닌 응답은 INTERNAL, 네트워크 오류는 status 0 NETWORK_ERROR', async () => {
    expect(await requestError(502, '<html>')).toMatchObject({ status: 502, code: 'INTERNAL' });
    expect(await requestError(0)).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
  });
});
