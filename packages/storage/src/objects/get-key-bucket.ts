import type { StorageBucket } from '../rules/upload-rules';

/** 정식 경로 키 → 버킷. applications/만 비공개 버킷이다 (12번 "경로") */
export const getKeyBucket = (key: string): StorageBucket =>
  key.startsWith('applications/') ? 'private' : 'public';
