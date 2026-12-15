import { PutObjectCommand } from '@aws-sdk/client-s3';
import { buildSeed, seedFiles } from '@repo/db/seed';

import { getBucketName, getR2Client } from '../client/get-r2-client';

// pnpm seed 2단계: 시드 문서가 가리키는 예시 파일(포트폴리오·과제)을 dev 비공개 버킷에 올린다(17번)
const main = async () => {
  const Bucket = getBucketName('private');
  if (!Bucket.includes('-dev-')) {
    throw new Error(`development 버킷이 아니라서 중단합니다(bucket: ${Bucket}).`);
  }
  const files = seedFiles(buildSeed(new Date()));
  for (const { key, body } of files) {
    await getR2Client().send(
      new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: 'application/pdf' }),
    );
  }
  process.stdout.write(`[seed] ${Bucket} 예시 파일 ${files.length}개 업로드\n`);
};

main().catch((error: unknown) => {
  process.stderr.write(`[seed] ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
