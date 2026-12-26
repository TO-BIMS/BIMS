import type { AuditLog } from '@/lib/schema/audit-logs';
import { formatKstMonthDayTime } from '@/lib/utils/date';

export const AuditLogTable = ({ logs }: { logs: AuditLog[] }) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed text-left text-14 text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="w-152 py-12 pr-12 pl-20">시각</th>
          <th className="w-272 px-12 py-12">관리자</th>
          <th className="py-12 pr-20 pl-12">내용</th>
        </tr>
      </thead>
      <tbody>
        {logs.map((log) => (
          <tr key={log.id} className="border-t border-border-divider">
            <td className="py-12 pr-12 pl-20">{formatKstMonthDayTime(log.createdAt)}</td>
            <td className="px-12 py-12 break-words">
              {log.actor.name} <span className="text-text-muted">({log.actor.role})</span>
            </td>
            <td className="py-12 pr-20 pl-12 break-words text-text-primary">{log.summary}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
