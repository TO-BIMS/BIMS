import { afterEach, describe, expect, it, vi } from 'vitest';

import { readStorageEnv } from './read-storage-env';

const ENV = {
  R2_ACCOUNT_ID: 'account',
  R2_ACCESS_KEY_ID: 'key',
  R2_SECRET_ACCESS_KEY: 'secret',
  R2_BUCKET_PUBLIC: 'public-bucket',
  R2_BUCKET_PRIVATE: 'private-bucket',
  R2_PUBLIC_URL: 'https://cdn-dev.bims.kr//',
};

describe('readStorageEnv', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('6개 값을 읽고 공개 주소 끝의 /를 뗀다', () => {
    for (const [name, value] of Object.entries(ENV)) vi.stubEnv(name, value);
    expect(readStorageEnv()).toEqual({
      accountId: 'account',
      accessKeyId: 'key',
      secretAccessKey: 'secret',
      publicBucket: 'public-bucket',
      privateBucket: 'private-bucket',
      publicUrl: 'https://cdn-dev.bims.kr',
    });
  });

  it('값이 없으면 변수 이름을 담아 throw한다', () => {
    for (const [name, value] of Object.entries(ENV)) vi.stubEnv(name, value);
    vi.stubEnv('R2_BUCKET_PRIVATE', '');
    expect(() => readStorageEnv()).toThrow(
      '[@repo/storage] R2_BUCKET_PRIVATE 환경 변수가 없습니다. .env.example을 확인해 주세요.',
    );
  });
});
