import { GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { getBucketName, getR2Client } from '../client/get-r2-client';

/** 비공개 객체 GET presigned URL 만료 (12번 "짧은 만료") */
export const DOWNLOAD_URL_EXPIRES_SEC = 300;

/** 비공개 버킷 객체(포트폴리오)를 여는 GET presigned URL (05번 관리자 다운로드) */
export const createDownloadUrl = async (key: string): Promise<string> =>
  getSignedUrl(
    getR2Client(),
    new GetObjectCommand({ Bucket: getBucketName('private'), Key: key }),
    {
      expiresIn: DOWNLOAD_URL_EXPIRES_SEC,
    },
  );
