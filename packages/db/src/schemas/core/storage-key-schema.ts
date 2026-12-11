import { z } from 'zod';

/**
 * 00번 `StorageKey`: R2 키. 요청에서 새 업로드는 'temp/...', 기존 이미지는 정식 경로.
 * 전체 URL이 아닌 키만 받는다(AGENTS.md 절대 규칙).
 */
export const storageKeySchema = z
  .string()
  .min(1)
  .regex(/^[^/:][^:]*$/, '저장 키 형식이 올바르지 않습니다.');

export type StorageKey = z.infer<typeof storageKeySchema>;
