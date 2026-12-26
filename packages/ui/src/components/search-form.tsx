'use client';

import { useState, type FormEvent } from 'react';

import { cn } from '../lib/cn';
import { Icon } from './icon';

// 00번 검색어 규칙: 최대 50자
const QUERY_MAX_LENGTH = 50;

export type SearchFormProps = {
  /** 주소의 q. 바뀌면 부모가 key로 다시 그려 입력값을 맞춘다 */
  defaultValue: string;
  onSearch: (q: string) => void;
  /** 화면마다 검색 대상이 달라 안내 문구를 받는다. 입력칸 이름(aria-label)으로도 쓴다 */
  placeholder: string;
  /** sm 46(기본, web) · xs 42(admin, 옆 필터와 같은 높이) */
  size?: 'sm' | 'xs';
};

/** 사용자 목록 검색창 (화면설계서 "사용자 목록 검색"). 엔터나 돋보기 버튼을 눌러야 검색한다 */
export const SearchForm = ({
  defaultValue,
  onSearch,
  placeholder,
  size = 'sm',
}: SearchFormProps) => {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative">
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        maxLength={QUERY_MAX_LENGTH}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn(
          size === 'xs' ? 'h-42 text-14' : 'h-46 text-15',
          'w-full rounded-[10px] border-1 border-border-default bg-bg-surface pr-84 pl-16 leading-[20px] text-text-primary placeholder:text-text-secondary [&::-webkit-search-cancel-button]:hidden',
        )}
      />
      {/* 입력칸만 비우고 검색은 다시 하지 않는다(화면설계서) */}
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          aria-label="검색어 지우기"
          className="absolute top-1/2 right-44 flex size-28 -translate-y-1/2 items-center justify-center text-text-secondary hover:text-text-body"
        >
          <Icon type="close-small" className="size-14" />
        </button>
      )}
      {/* Figma: 남색 버튼(sm 38, xs 34)이 입력칸 테두리 안쪽 오른쪽(4px 안)에 붙는다 */}
      <button
        type="submit"
        aria-label="검색"
        className={cn(
          'absolute top-4 right-4 flex items-center justify-center rounded-[8px] bg-action-dark text-text-inverse hover:opacity-90',
          size === 'xs' ? 'size-34' : 'size-38',
        )}
      >
        <Icon type="search" className="size-18" />
      </button>
    </form>
  );
};
