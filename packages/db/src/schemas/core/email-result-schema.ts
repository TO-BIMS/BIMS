import { z } from 'zod';

/** 00번 `EmailResult` (13번). SENT가 아니면 관리자 화면에 경고 */
export const emailResultSchema = z.enum([
  'SENT',
  'SKIPPED_NO_KEY',
  'SKIPPED_DAILY_LIMIT',
  'FAILED',
]);

export type EmailResult = z.infer<typeof emailResultSchema>;
