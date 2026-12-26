import type { AuditLogListQuery } from '@/lib/schema/audit-logs';

/** 작업 종류·쪽마다 따로 캐시한다 */
export const auditLogKeys = {
  all: ['audit-logs'] as const,
  list: (query: AuditLogListQuery) => [...auditLogKeys.all, 'list', query] as const,
};
