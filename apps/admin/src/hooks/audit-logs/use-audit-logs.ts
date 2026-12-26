import { useQuery } from '@tanstack/react-query';

import { auditLogListQueryOptions } from '@/lib/query/query-options/audit-logs';
import type { AuditLogListQuery } from '@/lib/schema/audit-logs';

export const useAuditLogs = (query: AuditLogListQuery) => useQuery(auditLogListQueryOptions(query));
