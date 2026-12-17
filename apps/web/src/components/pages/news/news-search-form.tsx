'use client';

import { useState, type FormEvent } from 'react';

// 00번 검색어 규칙: 최대 50자
const QUERY_MAX_LENGTH = 50;

type NewsSearchFormProps = {
  /** 주소의 q. 바뀌면 부모가 key로 다시 그려 입력값을 맞춘다 */
  defaultValue: string;
  onSearch: (q: string) => void;
};

/** 뉴스 목록 제목 검색창 (화면설계서 "사용자 목록 검색"). 엔터나 돋보기 버튼을 눌러야 검색한다 */
export const NewsSearchForm = ({ defaultValue, onSearch }: NewsSearchFormProps) => {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="flex items-center gap-8">
      <div className="relative flex-1">
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={QUERY_MAX_LENGTH}
          placeholder="제목으로 검색"
          aria-label="제목으로 검색"
          className="h-44 w-full rounded-sm border-1 border-border-default bg-bg-surface pr-40 pl-12 text-14 leading-[20px] text-text-primary placeholder:text-text-secondary [&::-webkit-search-cancel-button]:hidden"
        />
        {/* 입력칸만 비우고 검색은 다시 하지 않는다(화면설계서) */}
        {value && (
          <button
            type="button"
            onClick={() => setValue('')}
            aria-label="검색어 지우기"
            className="absolute top-1/2 right-8 flex size-28 -translate-y-1/2 items-center justify-center text-text-secondary hover:text-text-body"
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
      </div>
      <button
        type="submit"
        aria-label="검색"
        className="flex size-44 shrink-0 items-center justify-center rounded-sm bg-action-primary text-text-inverse hover:bg-action-primary-hover"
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
