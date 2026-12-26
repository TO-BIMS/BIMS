'use client';

import { SearchForm, Select } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { useCohorts } from '@/hooks/cohorts';
import { STUDENT_STATUS_LABELS } from '@/lib/constants';
import type { StudentListQuery } from '@/lib/schema/students';
import { createStudentHref } from '@/lib/utils/students';

const STATUS_OPTIONS = Object.entries(STUDENT_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const StudentFilters = ({ query }: { query: StudentListQuery }) => {
  const router = useRouter();
  const { data: cohorts = [] } = useCohorts();
  const q = String(query.q ?? '');

  return (
    <div className="flex items-end gap-16">
      <div className="w-200">
        <Select
          label="기수"
          size="xs"
          placeholder="모든 기수"
          options={cohorts.map(({ id, name }) => ({ value: id, label: name }))}
          value={query.cohortId ?? ''}
          onChange={(value) => router.push(createStudentHref(query, 'cohortId', value))}
        />
      </div>
      <div className="w-160">
        <Select
          label="상태"
          size="xs"
          placeholder="전체"
          options={STATUS_OPTIONS}
          value={query.status ?? ''}
          onChange={(value) => router.push(createStudentHref(query, 'status', value))}
        />
      </div>
      <div className="w-300">
        {/* 입력칸 이름은 SearchForm의 aria-label이 맡는다 */}
        <p aria-hidden className="mb-8 text-13 leading-[18px] font-bold text-text-secondary">
          검색
        </p>
        <SearchForm
          key={q}
          size="xs"
          defaultValue={q}
          placeholder="이름 · 이메일 검색"
          onSearch={(value) => router.push(createStudentHref(query, 'q', value))}
        />
      </div>
    </div>
  );
};
