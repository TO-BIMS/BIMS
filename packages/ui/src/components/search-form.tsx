'use client';

import { useState, type FormEvent } from 'react';

// 00번 검색어 규칙: 최대 50자
const QUERY_MAX_LENGTH = 50;

export type SearchFormProps = {
  /** 주소의 q. 바뀌면 부모가 key로 다시 그려 입력값을 맞춘다 */
  defaultValue: string;
  onSearch: (q: string) => void;
  /** 화면마다 검색 대상이 달라 안내 문구를 받는다. 입력칸 이름(aria-label)으로도 쓴다 */
  placeholder: string;
};

/** 사용자 목록 검색창 (화면설계서 "사용자 목록 검색"). 엔터나 돋보기 버튼을 눌러야 검색한다 */
export const SearchForm = ({ defaultValue, onSearch, placeholder }: SearchFormProps) => {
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
        className="h-46 w-full rounded-sm border-1 border-border-default bg-bg-surface pr-84 pl-12 text-14 leading-[20px] text-text-primary placeholder:text-text-secondary [&::-webkit-search-cancel-button]:hidden"
      />
      {/* 입력칸만 비우고 검색은 다시 하지 않는다(화면설계서) */}
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          aria-label="검색어 지우기"
          className="absolute top-1/2 right-44 flex size-28 -translate-y-1/2 items-center justify-center text-text-secondary hover:text-text-body"
        >
          <svg
            aria-hidden
            viewBox="0 0 16 16"
            className="size-14"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M3 3l10 10M13 3L3 13" />
          </svg>
        </button>
      )}
      {/* Figma: 38px 남색 버튼이 입력칸 테두리 안쪽 오른쪽(4px 안)에 붙는다 */}
      <button
        type="submit"
        aria-label="검색"
        className="absolute top-4 right-4 flex size-38 items-center justify-center rounded-sm bg-brand-midnight text-text-inverse hover:opacity-90"
      >
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          className="size-18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="9" cy="9" r="6" />
          <path d="M14 14l4 4" />
        </svg>
      </button>
    </form>
  );
};
