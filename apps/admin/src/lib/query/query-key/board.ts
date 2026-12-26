import type {
  AdminBoardReportListQuery,
  AdminCommentListQuery,
  AdminPostListQuery,
} from '@/lib/schema/board';

/** 글을 지우면 댓글 목록도, 밴하면 두 목록의 작성자 상태도 바뀌므로 all로 함께 무효화한다 */
export const boardKeys = { all: ['board'] as const };

/** 상태·검색어·쪽마다 따로 캐시한다 */
export const postKeys = {
  list: (query: AdminPostListQuery) => [...boardKeys.all, 'posts', query] as const,
  detail: (postId: string) => [...boardKeys.all, 'posts', postId] as const,
};

export const commentKeys = {
  list: (query: AdminCommentListQuery) => [...boardKeys.all, 'comments', query] as const,
};

export const reportKeys = {
  list: (query: AdminBoardReportListQuery) => [...boardKeys.all, 'reports', query] as const,
  detail: (reportId: string) => [...boardKeys.all, 'reports', reportId] as const,
};
