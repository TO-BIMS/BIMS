import { queryOptions } from '@tanstack/react-query';

import { getAuditLogs } from '@/api/audit-logs';
import { auditLogKeys } from '@/lib/query/query-key';
import type { AuditLogListQuery } from '@/lib/schema/audit-logs';

export const auditLogListQueryOptions = (query: AuditLogListQuery) =>
  queryOptions({
    queryKey: auditLogKeys.list(query),
    queryFn: () => getAuditLogs(query),
  });
