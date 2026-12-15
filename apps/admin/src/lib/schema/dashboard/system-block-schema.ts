import { z } from 'zod';

import { auditLogSchema } from '../audit-logs/audit-log-schema';

/** 15번 `SystemBlock` (GET /api/dashboard/system, super_admin). 최신 5건 */
export const systemBlockSchema = z.object({ logs: z.array(auditLogSchema).max(5) });

export type SystemBlock = z.infer<typeof systemBlockSchema>;
