import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { UploadRequest, UploadResponse } from '@repo/db/schemas';

import { getBucketName, getR2Client } from '../client/get-r2-client';
import { publicUrl } from '../public-url';
import { buildTempKey } from '../rules/build-temp-key';
import { UPLOAD_RULES } from '../rules/upload-rules';

/** PUT presigned URL 만료 (12번: 5분) */
export const UPLOAD_URL_EXPIRES_SEC = 300;

/**
 * 업로드 주소 발급 (12번 "업로드 흐름" 2단계). 검사(validateUploadRequest)를 통과한 요청만 넘긴다.
 * 키는 서버가 만들고(temp/), Content-Type을 서명에 넣어 브라우저가 같은 MIME으로만 올릴 수 있게 한다.
 */
export const createUpload = async (request: UploadRequest): Promise<UploadResponse> => {
  const rule = UPLOAD_RULES[request.purpose];
  const key = buildTempKey(request.purpose, request.mime);
  const uploadUrl = await getSignedUrl(
    getR2Client(),
    new PutObjectCommand({
      Bucket: getBucketName(rule.bucket),
      Key: key,
      ContentType: request.mime,
    }),
    // content-type을 서명 헤더에 넣어야 R2가 다른 Content-Type의 PUT을 거절한다(기본값은 서명하지 않음)
    { expiresIn: UPLOAD_URL_EXPIRES_SEC, signableHeaders: new Set(['content-type']) },
  );
  return { uploadUrl, key, publicUrl: rule.bucket === 'public' ? publicUrl(key) : null };
};
