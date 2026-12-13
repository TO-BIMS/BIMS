import { z } from 'zod';

/** 00번 `HHmm`: 'HH:mm', KST */
export const hhmmSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export type HHmm = z.infer<typeof hhmmSchema>;
