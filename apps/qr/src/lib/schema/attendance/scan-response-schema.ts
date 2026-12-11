import { entryResultSchema, isoDateTimeSchema, scanResultSchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 08번 `ScanResponse` */
export const scanResponseSchema = z.object({
  cohortName: z.string(),
  result: scanResultSchema,
  /** 이번 스캔의 서버 시각 */
  at: isoDateTimeSchema,
  /** 퇴실 화면에서 입실 결과를 작게 보여 줄 때 쓴다 */
  checkInAt: isoDateTimeSchema,
  entryResult: entryResultSchema,
});

export type ScanResponse = z.infer<typeof scanResponseSchema>;
