'use client';

import type { FormEvent } from 'react';

// shortcut: cmsPostListQuerySchema에 q가 없고 후기와 함께 쓰는 코드라 PM 확인 전에는 모양만 둔다(제출해도 아무 일 없음), 확정되면 주소 q로 연결한다
const preventSubmit = (event: FormEvent<HTMLFormElement>) => event.preventDefault();

export const NewsSearchForm = () => (
  <form role="search" onSubmit={preventSubmit} className="flex items-center gap-8">
    <input
      type="search"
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
