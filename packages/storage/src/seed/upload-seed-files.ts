import { PutObjectCommand } from '@aws-sdk/client-s3';

import { getBucketName, getR2Client } from '../client/get-r2-client';

/** 시드 문서가 가리키는 예시 PDF(포트폴리오·과제)를 비공개 버킷에 올린다(17번) */
export const uploadSeedFiles = async (files: { key: string; body: Buffer }[]): Promise<void> => {
  const Bucket = getBucketName('private');
  for (const { key, body } of files) {
    await getR2Client().send(
      new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: 'application/pdf' }),
    );
  }
};
