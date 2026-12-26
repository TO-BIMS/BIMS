import { axiosInstance } from '@/api/core';
import type { AuditLogListQuery, AuditLogPage } from '@/lib/schema/audit-logs';

/** GET /api/audit-logs?action=&page= (20번, super_admin, 최신순) */
export const getAuditLogs = async (query: AuditLogListQuery): Promise<AuditLogPage> => {
  const response = await axiosInstance.get<AuditLogPage>('/audit-logs', { params: query });
  return response.data;
};
