/** 감사 로그 주소. 종류를 비우면 전체, 쪽을 비우면 1쪽이다 */
export const createAuditLogHref = (action?: string, page?: number) => {
  const params = new URLSearchParams();
  if (action) params.set('action', action);
  if (page) params.set('page', String(page));
  return `/audit-logs?${params}`;
};
