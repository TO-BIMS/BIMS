export const postKeys = {
  all: ['posts'] as const,
  /** MockAPI가 전체 개수를 주지 않아 목록 전체를 받아 화면에서 자르므로 page는 키에 넣지 않는다 */
  list: () => [...postKeys.all, 'list'] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  detail: (postId: string) => [...postKeys.details(), postId] as const,
};

export const commentKeys = {
  all: ['comments'] as const,
  list: (postId: string) => [...commentKeys.all, 'list', postId] as const,
};
