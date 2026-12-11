import { z } from 'zod';

import { idSchema } from './id-schema';

/** 00번 `AdminRef`: 처리한 관리자 표시용 */
export const adminRefSchema = z.object({ id: idSchema, name: z.string() });

export type AdminRef = z.infer<typeof adminRefSchema>;
