import { HeadObjectCommand } from '@aws-sdk/client-s3';

import { getBucketName, getR2Client } from '../client/get-r2-client';
import { getKeyBucket } from './delete-objects';

/** 정식 경로 객체의 실제 크기·형식 (05번 포트폴리오 저장. 요청 값은 믿지 않는다, 12번 2026-12-17) */
export const getObjectInfo = async (key: string) => {
  const head = await getR2Client().send(
    new HeadObjectCommand({ Bucket: getBucketName(getKeyBucket(key)), Key: key }),
  );
  return { size: head.ContentLength ?? 0, mime: head.ContentType ?? '' };
};
