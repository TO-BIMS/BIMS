import type { PageMeta } from '@repo/db/schemas';

/** 목록 응답 `{ data: T[], page }` (00번, 페이지 번호 방식) */
export const respondPage = <T>(items: T[], page: PageMeta): Response =>
  Response.json({ data: items, page });
