'use client';

import { CMS_POST_TYPES } from '@repo/db/constants';
import { buttonVariants, FilterTabs, SearchForm, Select } from '@repo/ui';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

import { CMS_POST_STATUS_LABELS, CMS_POST_TYPE_LABELS } from '@/lib/constants';

const STATUS_OPTIONS = Object.entries(CMS_POST_STATUS_LABELS).map(([value, label]) => ({
  value,
  label,
}));

export const CmsPostFilters = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const type = searchParams.get('type') === 'INTERVIEW' ? 'INTERVIEW' : 'NEWS';
  const q = searchParams.get('q') ?? '';

  const createHref = (name: 'type' | 'status' | 'q', value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(name, value);
    else params.delete(name);
    // 조건이 바뀌면 1쪽부터 본다
    params.delete('page');
    return `/cms/posts?${params}`;
  };

  return (
    <div className="flex items-end gap-16">
      <FilterTabs
        ariaLabel="글 유형"
        linkComponent={Link}
        items={CMS_POST_TYPES.map((value) => ({
          label: CMS_POST_TYPE_LABELS[value],
          href: createHref('type', value),
        }))}
        currentHref={createHref('type', type)}
      />
      <div className="w-160">
        <Select
          label="상태"
          size="xs"
          placeholder="전체"
          options={STATUS_OPTIONS}
          value={searchParams.get('status') ?? ''}
          onChange={(value) => router.push(createHref('status', value))}
        />
      </div>
      <div className="w-300">
        <SearchForm
          key={q}
          size="xs"
          defaultValue={q}
          placeholder="제목으로 검색"
          onSearch={(value) => router.push(createHref('q', value))}
        />
      </div>
      <Link
        href={`/cms/posts/new?type=${type}`}
        className={buttonVariants({ className: 'ml-auto' })}
      >
        글쓰기
      </Link>
    </div>
  );
};
