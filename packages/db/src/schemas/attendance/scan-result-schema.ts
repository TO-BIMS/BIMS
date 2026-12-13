import { z } from 'zod';

/** 08번 `ScanResult`: 이번 스캔의 결과 */
export const scanResultSchema = z.enum(['PRESENT', 'LATE', 'EARLY_LEAVE', 'CHECKED_OUT']);

export type ScanResult = z.infer<typeof scanResultSchema>;
