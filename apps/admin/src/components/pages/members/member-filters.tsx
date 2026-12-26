'use client';

import { SearchForm, Select } from '@repo/ui';
import { useRouter } from 'next/navigation';

import { MEMBER_STATUS_LABELS } from '@/lib/constants';
import type { MemberListQuery } from '@/lib/schema/members';
import { createMemberHref } from '@/lib/utils/members';

const STATUS_OPTIONS = Object.entries(MEMBER_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const MemberFilters = ({ query }: { query: MemberListQuery }) => {
  const router = useRouter();
  const q = String(query.q ?? '');

  return (
    <div className="flex items-end gap-16">
      <div className="w-160">
        <Select
          label="상태"
          size="xs"
          placeholder="전체"
          options={STATUS_OPTIONS}
          value={query.status ?? ''}
          onChange={(value) => router.push(createMemberHref(query, 'status', value))}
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
          placeholder="닉네임 · 이메일 검색"
          onSearch={(value) => router.push(createMemberHref(query, 'q', value))}
        />
      </div>
    </div>
  );
};
