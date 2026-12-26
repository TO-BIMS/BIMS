import type { ComponentType, ReactNode } from 'react';

import { cn } from '../lib/cn';

type PaginationLinkProps = {
  href: string;
  className?: string;
  'aria-label'?: string;
  children: ReactNode;
};

export type PaginationProps = {
  currentPage: number;
  totalPages: number;
  /** 쪽 번호 → 주소. 검색어를 남기는 일은 목록이 정한다 */
  getHref: (page: number) => string;
  /**
   * 쪽 링크를 그릴 컴포넌트. Next 앱은 next/link의 Link를 넘겨 새로고침 없이 옮긴다
   * (@repo/ui는 next에 의존하지 않는다). 없으면 <a>
   */
  linkComponent?: ComponentType<PaginationLinkProps> | 'a';
  /** 바깥 여백. 놓이는 화면마다 위 간격이 달라 목록이 정한다 */
  className?: string;
};

/** 한 번에 보여 줄 쪽 번호 개수 (이전 1 2 3 4 5 다음) */
const VISIBLE_PAGE_COUNT = 5;

/** 현재 쪽이 가운데 오도록 번호 범위를 정한다. 예: 10쪽 중 7쪽 → 5~9 */
const getVisiblePages = (currentPage: number, totalPages: number) => {
  const half = Math.floor(VISIBLE_PAGE_COUNT / 2);
  const start = Math.max(1, Math.min(currentPage - half, totalPages - VISIBLE_PAGE_COUNT + 1));
  const end = Math.min(totalPages, start + VISIBLE_PAGE_COUNT - 1);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
};

// Figma 공통 Button(Outline, size 40): 높이 40px, 모서리 10px(맞는 토큰이 없어 값으로 쓴다)
const boxClass =
  'flex h-40 min-w-40 items-center justify-center rounded-[10px] border-1 px-8 text-14 leading-[20px]';
const linkClass = cn(
  boxClass,
  'border-border-default bg-bg-surface font-bold text-text-body hover:bg-bg-subtle',
);
const disabledClass = cn(boxClass, 'border-border-divider bg-bg-surface text-text-disabled');

/** 사용자·관리자 목록의 쪽 번호 페이지네이션. 2쪽 미만이면 그리지 않는다(00번 명세) */
export const Pagination = ({
  currentPage,
  totalPages,
  getHref,
  linkComponent: LinkComponent = 'a',
  className,
}: PaginationProps) => {
  if (totalPages < 2) return null;

  return (
    <nav
      aria-label="페이지 이동"
      className={cn('flex items-center justify-center gap-4', className)}
    >
      {currentPage > 1 ? (
        <LinkComponent href={getHref(currentPage - 1)} className={linkClass}>
          이전
        </LinkComponent>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          이전
        </span>
      )}
      {getVisiblePages(currentPage, totalPages).map((page) =>
        page === currentPage ? (
          <span
            key={page}
            aria-current="page"
            className={cn(
              boxClass,
              'border-action-primary bg-action-primary font-bold text-text-inverse',
            )}
          >
            {page}
          </span>
        ) : (
          <LinkComponent
            key={page}
            href={getHref(page)}
            aria-label={`${page}쪽`}
            className={linkClass}
          >
            {page}
          </LinkComponent>
        ),
      )}
      {currentPage < totalPages ? (
        <LinkComponent href={getHref(currentPage + 1)} className={linkClass}>
          다음
        </LinkComponent>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          다음
        </span>
      )}
    </nav>
  );
};
