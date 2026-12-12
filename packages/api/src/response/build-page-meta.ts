import type { PageMeta } from '@repo/db/schemas';

/** 목록 응답의 `page` (00번). 0건이면 totalPages 0 → 페이지네이션 UI를 그리지 않는다 */
export const buildPageMeta = ({
  page,
  limit,
  total,
}: {
  page: number;
  limit: number;
  total: number;
}): PageMeta => ({ page, limit, total, totalPages: Math.ceil(total / limit) });
