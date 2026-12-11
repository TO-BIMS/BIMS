import { z } from 'zod';

/** 00번 `IsoDate`: 'YYYY-MM-DD', KST 날짜 */
export const isoDateSchema = z.iso.date();

export type IsoDate = z.infer<typeof isoDateSchema>;
