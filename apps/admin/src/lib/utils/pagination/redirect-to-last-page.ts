import type { PageMeta } from '@repo/db/schemas';
import { redirect } from 'next/navigation';

/** 마지막 쪽의 항목을 다 처리했거나 없는 쪽을 열었으면 마지막 쪽으로 보낸다. 컴포넌트를 그리는 중에 부른다 */
export const redirectToLastPage = (
  { page, total, totalPages }: PageMeta,
  getHref: (page: number) => string,
) => {
  if (total > 0 && page > totalPages) redirect(getHref(totalPages));
};
