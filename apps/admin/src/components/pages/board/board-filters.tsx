'use client';

import { SearchForm, Select } from '@repo/ui';
import { useRouter, useSearchParams } from 'next/navigation';

import { BOARD_VISIBILITY_LABELS } from '@/lib/constants';

const VISIBILITY_OPTIONS = Object.entries(BOARD_VISIBILITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const BoardFilters = ({ tab }: { tab: 'posts' | 'comments' }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const q = searchParams.get('q') ?? '';

  const createHref = (name: 'visibility' | 'q', value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(name, value);
    else params.delete(name);
    // 조건이 바뀌면 1쪽부터 본다
    params.delete('page');
    return `/cms/board?${params}`;
  };

  return (
    <>
      <div className="w-200">
        <Select
          label="상태"
          size="xs"
          placeholder="전체 (숨김 포함)"
          options={VISIBILITY_OPTIONS}
          value={searchParams.get('visibility') ?? ''}
          onChange={(value) => router.push(createHref('visibility', value))}
        />
      </div>
      <div className="w-300">
        <SearchForm
          key={q}
          defaultValue={q}
          placeholder={tab === 'posts' ? '제목 · 작성자 검색' : '댓글 내용 · 작성자 검색'}
          onSearch={(value) => router.push(createHref('q', value))}
        />
      </div>
    </>
  );
};
