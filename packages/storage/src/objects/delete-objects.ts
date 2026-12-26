import { DeleteObjectCommand } from '@aws-sdk/client-s3';

import { getBucketName, getR2Client } from '../client/get-r2-client';
import type { StorageBucket } from '../rules/upload-rules';

/** 정식 경로 키 → 버킷. applications/와 assignments/만 비공개 버킷이다 (12번 "경로") */
export const getKeyBucket = (key: string): StorageBucket =>
  key.startsWith('applications/') || key.startsWith('assignments/') ? 'private' : 'public';

export type DeleteResult = { deleted: string[]; failed: string[] };

/**
 * 정식 경로 객체 삭제 (12번 "헬퍼"). 실패해도 throw하지 않고 결과를 돌려준다.
 * 호출 측이 실패를 기록한다(예: portfolio.deleteError). seed/는 지우지 않는다.
 */
export const deleteObjects = async (keys: readonly string[]): Promise<DeleteResult> => {
  const client = getR2Client();
  const targets = [...new Set(keys)].filter((key) => key && !key.startsWith('seed/'));
  const results = await Promise.all(
    targets.map(async (key) => {
      try {
        await client.send(
          new DeleteObjectCommand({ Bucket: getBucketName(getKeyBucket(key)), Key: key }),
        );
        return { key, ok: true };
      } catch {
        return { key, ok: false };
      }
    }),
  );
  return {
    deleted: results.filter((result) => result.ok).map((result) => result.key),
    failed: results.filter((result) => !result.ok).map((result) => result.key),
  };
};

/** 한 개 삭제. 성공하면 true */
export const deleteObject = async (key: string): Promise<boolean> =>
  (await deleteObjects([key])).failed.length === 0;
