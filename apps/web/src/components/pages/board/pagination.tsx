import { cn } from '@repo/ui';
import Link from 'next/link';

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  getHref: (page: number) => string;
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

const boxClass =
  'flex h-36 min-w-36 items-center justify-center rounded-md border-1 px-8 text-14 leading-[20px]';
// 색은 Figma 목록 디자인 hex(공용 색 토큰이 생기면 바꾼다)
const linkClass = cn(
  boxClass,
  'border-border-default bg-white font-bold text-text-body hover:bg-bg-subtle',
);
const disabledClass = cn(boxClass, 'border-border-divider bg-white text-navy-300');

/**
 * 쪽 번호 페이지네이션. 2쪽 미만이면 그리지 않는다.
 * TODO(packages/ui 후보): 다른 화면에서도 쓰게 되면 packages/ui로 옮긴다.
 */
export const Pagination = ({ currentPage, totalPages, getHref }: PaginationProps) => {
  if (totalPages < 2) return null;

  return (
    <nav aria-label="페이지 이동" className="mt-24 flex items-center justify-center gap-4">
      {currentPage > 1 ? (
        <Link href={getHref(currentPage - 1)} className={linkClass}>
          이전
        </Link>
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
            className={cn(boxClass, 'border-border-brand bg-action-primary font-bold text-white')}
          >
            {page}
          </span>
        ) : (
          <Link key={page} href={getHref(page)} aria-label={`${page}쪽`} className={linkClass}>
            {page}
          </Link>
        ),
      )}
      {currentPage < totalPages ? (
        <Link href={getHref(currentPage + 1)} className={linkClass}>
          다음
        </Link>
      ) : (
        <span aria-disabled="true" className={disabledClass}>
          다음
        </span>
      )}
    </nav>
  );
};
