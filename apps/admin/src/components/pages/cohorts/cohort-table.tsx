import type { CohortStatus } from '@repo/db/constants';
import { Badge, Button, buttonVariants, type BadgeProps } from '@repo/ui';
import Link from 'next/link';

import { CohortChip } from '@/components/ui';
import { COHORT_STATUS_SHORT_LABELS } from '@/lib/constants';
import type { AdminCohortListItem } from '@/lib/schema/cohorts';
import { formatDotDate, toKstDate } from '@/lib/utils/date';

const STATUS_TONES: Record<CohortStatus, BadgeProps['tone']> = {
  RECRUITING: 'brand',
  IN_PROGRESS: 'success',
  ENDED: 'neutral',
};

type CohortTableProps = {
  cohorts: AdminCohortListItem[];
  canEdit: boolean;
  isSuperAdmin: boolean;
};

export const CohortTable = ({ cohorts, canEdit, isSuperAdmin }: CohortTableProps) => (
  <div className="overflow-hidden rounded-lg border-1 border-border-default bg-bg-surface">
    <table className="w-full table-fixed text-left text-14 text-text-body">
      <thead className="bg-bg-subtle text-13 text-text-secondary">
        <tr>
          <th className="py-12 pr-12 pl-20">기수명</th>
          <th className="w-[12%] px-12 py-12">과정</th>
          <th className="w-[12%] px-12 py-12">정원</th>
          <th className="w-[12%] px-12 py-12">접수</th>
          <th className="w-[12%] px-12 py-12">생성 일자</th>
          <th className="w-[12%] px-12 py-12">운영 상태</th>
          {/* 버튼 80(수정 권한이 있으면 2개 + 간격 8) + 좌우 여백 */}
          <th className={canEdit ? 'w-200 py-12 pr-20 pl-12' : 'w-112 py-12 pr-20 pl-12'}>관리</th>
        </tr>
      </thead>
      <tbody>
        {cohorts.map((cohort) => (
          <tr key={cohort.id} className="border-t border-border-divider">
            <td
              className="truncate py-12 pr-12 pl-20 font-bold text-text-primary"
              title={cohort.name}
            >
              {cohort.name}
            </td>
            <td className="px-12 py-12" title={cohort.courseName}>
              <CohortChip courseCode={cohort.courseCode} label={cohort.courseCode} size="table" />
            </td>
            <td className="px-12 py-12">
              {cohort.acceptedCount}/{cohort.capacity}
            </td>
            <td className="px-12 py-12">{cohort.applicationCount ?? '-'}</td>
            <td className="px-12 py-12">{formatDotDate(toKstDate(cohort.createdAt))}</td>
            <td className="px-12 py-12">
              <Badge tone={STATUS_TONES[cohort.status]} size="table">
                {COHORT_STATUS_SHORT_LABELS[cohort.status]}
              </Badge>
            </td>
            <td className="py-12 pr-20 pl-12">
              <div className="flex gap-8">
                {canEdit && (cohort.status !== 'ENDED' || isSuperAdmin) && (
                  <Link
                    href={`/cohorts/${cohort.id}/edit`}
                    className={buttonVariants({ variant: 'secondary', size: 'table' })}
                  >
                    기수 수정
                  </Link>
                )}
                {/* SPEC: 04 PM 결정(2026-12-24) 종료된 기수는 super_admin만 수정한다 */}
                {canEdit && cohort.status === 'ENDED' && !isSuperAdmin && (
                  <Button variant="secondary" size="table" disabled>
                    기수 수정
                  </Button>
                )}
                <Link
                  href={`/cohorts/${cohort.id}`}
                  className={buttonVariants({ variant: 'secondary', size: 'table' })}
                >
                  상세 보기
                </Link>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
