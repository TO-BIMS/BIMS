'use client';

import { Select } from '@repo/ui';
import { useRouter, useSearchParams } from 'next/navigation';

import { INQUIRY_STATUS_LABELS, INQUIRY_TYPE_LABELS } from '@/lib/constants';

const toOptions = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }));

export const InquiryFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const changeFilter = (name: 'type' | 'status', value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(name, value);
    else params.delete(name);
    // 조건이 바뀌면 1쪽부터 본다
    params.delete('page');
    router.push(`/inquiries?${params}`);
  };

  return (
    <div className="flex flex-wrap gap-12">
      <div className="w-140">
        <Select
          label="유형"
          size="xs"
          placeholder="전체"
          options={toOptions(INQUIRY_TYPE_LABELS)}
          value={searchParams.get('type') ?? ''}
          onChange={(value) => changeFilter('type', value)}
        />
      </div>
      <div className="w-140">
        <Select
          label="처리 상태"
          size="xs"
          placeholder="전체"
          options={toOptions(INQUIRY_STATUS_LABELS)}
          value={searchParams.get('status') ?? ''}
          onChange={(value) => changeFilter('status', value)}
        />
      </div>
    </div>
  );
};
