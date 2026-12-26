import 'server-only';

import { buildPageMeta } from '@repo/api';
import { AuditLog, connectDB } from '@repo/db';
import type { z } from 'zod';

import { auditLogListQuerySchema, type AuditLog as AuditLogItem } from '@/lib/schema/audit-logs';

type ListQuery = z.infer<typeof auditLogListQuerySchema>;

/** 감사 로그 목록, 최신순 (20번, ADM-23) */
export const listAuditLogs = async ({ page, limit, action }: ListQuery) => {
  await connectDB();
  const filter = action ? { action } : {};
  const [logs, total] = await Promise.all([
    AuditLog.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    AuditLog.countDocuments(filter),
  ]);
  const data: AuditLogItem[] = logs.map((log) => ({
    id: String(log._id),
    actor: { id: String(log.actorId), name: log.actorName, role: log.actorRole },
    action: log.action,
    summary: log.summary,
    createdAt: log.createdAt.toISOString(),
  }));
  return { data, page: buildPageMeta({ page, limit, total }) };
};
