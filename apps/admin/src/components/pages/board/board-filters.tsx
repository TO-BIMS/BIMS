'use client';

import { SearchForm, Select } from '@repo/ui';
import { useRouter, useSearchParams } from 'next/navigation';

import { BOARD_VISIBILITY_LABELS } from '@/lib/constants';
import { createBoardHref } from '@/lib/utils/board';

const VISIBILITY_OPTIONS = Object.entries(BOARD_VISIBILITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const BoardFilters = ({ tab }: { tab: 'posts' | 'comments' }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';

  return (
    <>
      <div className="w-200">
        <Select
          label="상태"
          size="xs"
          placeholder="전체 (숨김 포함)"
          options={VISIBILITY_OPTIONS}
          value={searchParams.get('visibility') ?? ''}
          onChange={(value) => router.push(createBoardHref(searchParams, 'visibility', value))}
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
          placeholder={tab === 'posts' ? '제목 · 작성자 검색' : '내용 · 작성자 검색'}
          onSearch={(value) => router.push(createBoardHref(searchParams, 'q', value))}
        />
      </div>
    </>
  );
};
