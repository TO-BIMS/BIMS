import { ListObjectsV2Command } from '@aws-sdk/client-s3';

import { getBucketName, getR2Client } from '../client/get-r2-client';
import { deleteObjects, getKeyBucket } from '../objects/delete-objects';

/** 방문자가 올린 파일이 있는 경로 (17번). seed/와 assignments/는 지우지 않는다 */
const VISITOR_PREFIXES = ['board/', 'profile/', 'cms/', 'applications/'];

/** 방문자 업로드를 모두 지우고 실패한 개수를 돌려준다. 데모 초기화 전용 */
export const deleteVisitorFiles = async (): Promise<number> => {
  let failedCount = 0;
  for (const Prefix of VISITOR_PREFIXES) {
    const Bucket = getBucketName(getKeyBucket(Prefix));
    let token: string | undefined;
    do {
      const page = await getR2Client().send(
        new ListObjectsV2Command({ Bucket, Prefix, ContinuationToken: token }),
      );
      const { failed } = await deleteObjects((page.Contents ?? []).map(({ Key }) => Key!));
      failedCount += failed.length;
      token = page.NextContinuationToken;
    } while (token);
  }
  return failedCount;
};
