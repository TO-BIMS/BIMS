import { S3Client } from '@aws-sdk/client-s3';

import { readStorageEnv } from '../config/read-storage-env';

// R2는 S3 호환 API라 AWS SDK S3 클라이언트를 그대로 쓴다. 서버리스에서 다시 만들지 않게 globalThis에 둔다.
const globalForR2 = globalThis as typeof globalThis & { __r2Client?: S3Client };

export const getR2Client = (): S3Client => {
  if (!globalForR2.__r2Client) {
    const env = readStorageEnv();
    globalForR2.__r2Client = new S3Client({
      region: 'auto',
      endpoint: `https://${env.accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: env.accessKeyId, secretAccessKey: env.secretAccessKey },
      // SDK 기본값(체크섬 자동 계산)은 presigned URL에 체크섬 매개변수를 붙여 브라우저 PUT이 실패한다.
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }
  return globalForR2.__r2Client;
};

/** 버킷 종류 → 버킷 이름 */
export const getBucketName = (bucket: 'public' | 'private'): string => {
  const env = readStorageEnv();
  return bucket === 'public' ? env.publicBucket : env.privateBucket;
};
