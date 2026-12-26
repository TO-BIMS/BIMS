import { AUDIT_ACTIONS } from '@repo/db/constants';
import { adminPageQuerySchema } from '@repo/db/schemas';
import { z } from 'zod';

/** 20번 `AuditLogListQuery` */
export const auditLogListQuerySchema = adminPageQuerySchema.extend({
  action: z.enum(AUDIT_ACTIONS).optional(),
});

export type AuditLogListQuery = z.input<typeof auditLogListQuerySchema>;
