import { z } from 'zod';

/** 08번 `ScanRequest` (POST /api/qr/scan). strict: 다른 필드(시각 등)가 있으면 400 */
export const scanRequestSchema = z.strictObject({
  payload: z.string().min(1).max(500),
});

export type ScanRequest = z.infer<typeof scanRequestSchema>;
