export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  /** 검색어·쪽마다 따로 캐시한다. 글 작성·수정·삭제 뒤에는 lists()로 모두 무효화한다 */
  list: (page: number, q = '') => [...postKeys.lists(), q, page] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  detail: (postId: string) => [...postKeys.details(), postId] as const,
};

export const commentKeys = {
  all: ['comments'] as const,
  list: (postId: string) => [...commentKeys.all, 'list', postId] as const,
};
