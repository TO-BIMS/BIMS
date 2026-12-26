'use client';

import { AUDIT_ACTIONS } from '@repo/db/constants';
import { Select } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { AUDIT_ACTION_LABELS } from '@/lib/constants';
import type { AuditLogListQuery } from '@/lib/schema/audit-logs';
import { createAuditLogHref } from '@/lib/utils/audit-logs';

const ACTION_OPTIONS = AUDIT_ACTIONS.map((value) => ({ value, label: AUDIT_ACTION_LABELS[value] }));

export const AuditLogFilter = ({ query }: { query: AuditLogListQuery }) => {
  const router = useRouter();

  return (
    <div className="w-180">
      <Select
        label="작업 종류"
        size="xs"
        placeholder="전체"
        options={ACTION_OPTIONS}
        value={query.action ?? ''}
        onChange={(action) => router.push(createAuditLogHref(action))}
      />
    </div>
  );
};
