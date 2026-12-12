import { readStorageEnv } from './config/read-storage-env';

/** 공개 버킷 키 → 공개 주소 `R2_PUBLIC_URL/<key>` (12번). 비공개 버킷 객체에는 쓰지 않는다 */
export const publicUrl = (key: string): string => `${readStorageEnv().publicUrl}/${key}`;
