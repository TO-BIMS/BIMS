'use client';

import { Select } from '@repo/ui';
import { useRouter, useSearchParams } from 'next/navigation';

import { BOARD_REPORT_STATUS_LABELS, BOARD_REPORT_TARGET_LABELS } from '@/lib/constants';
import { createBoardHref } from '@/lib/utils/board';

const STATUS_OPTIONS = Object.entries(BOARD_REPORT_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

const TARGET_OPTIONS = Object.entries(BOARD_REPORT_TARGET_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const ReportFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <>
      <div className="w-160">
        <Select
          label="상태"
          size="xs"
          placeholder="전체"
          options={STATUS_OPTIONS}
          value={searchParams.get('status') ?? ''}
          onChange={(value) => router.push(createBoardHref(searchParams, 'status', value))}
        />
      </div>
      <div className="w-160">
        <Select
          label="대상"
          size="xs"
          placeholder="전체"
          options={TARGET_OPTIONS}
          value={searchParams.get('targetType') ?? ''}
          onChange={(value) => router.push(createBoardHref(searchParams, 'targetType', value))}
        />
      </div>
    </>
  );
};
