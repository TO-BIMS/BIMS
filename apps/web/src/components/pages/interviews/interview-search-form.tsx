'use client';

import { useState, type FormEvent } from 'react';

type InterviewSearchFormProps = {
  /** 주소의 q. 바뀌면 부모가 key로 다시 그려 입력값을 맞춘다 */
  defaultValue: string;
  onSearch: (q: string) => void;
};

/** 후기 제목 검색창. 엔터나 돋보기 버튼을 눌러야 검색한다 */
export const InterviewSearchForm = ({ defaultValue, onSearch }: InterviewSearchFormProps) => {
  const [value, setValue] = useState(defaultValue);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="flex items-center gap-8">
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        // 00번 검색어 규칙: 최대 50자
        maxLength={50}
        placeholder="제목으로 검색"
        aria-label="제목으로 검색"
        className="h-44 w-full flex-1 rounded-sm border-1 border-border-default bg-bg-surface px-12 text-14 leading-[20px] text-text-primary placeholder:text-text-secondary"
      />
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
