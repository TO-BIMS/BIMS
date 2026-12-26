import { ListTable } from '@/components/ui';
import type { AuditLog } from '@/lib/schema/audit-logs';
import { formatKstMonthDayTime } from '@/lib/utils/date';

export const AuditLogTable = ({ logs }: { logs: AuditLog[] }) => (
  <ListTable>
    <thead>
      <tr>
        <th className="w-152 py-12 pr-12">시각</th>
        <th className="w-272 px-12 py-12">관리자</th>
        <th className="py-12 pr-20 pl-12">내용</th>
      </tr>
    </thead>
    <tbody>
      {logs.map((log) => (
        <tr key={log.id} className="border-t border-border-divider">
          <td className="py-12 pr-12">{formatKstMonthDayTime(log.createdAt)}</td>
          <td className="px-12 py-12 break-words">
            {log.actor.name} <span className="text-text-muted">({log.actor.role})</span>
          </td>
          <td className="py-12 pr-20 pl-12 break-words text-text-primary">{log.summary}</td>
        </tr>
      ))}
    </tbody>
  </ListTable>
);
