export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  /** 쪽마다 따로 캐시한다. 글 작성·수정·삭제 뒤에는 lists()로 모든 쪽을 무효화한다 */
  list: (page: number) => [...postKeys.lists(), page] as const,
  details: () => [...postKeys.all, 'detail'] as const,
  detail: (postId: string) => [...postKeys.details(), postId] as const,
};

export const commentKeys = {
  all: ['comments'] as const,
  list: (postId: string) => [...commentKeys.all, 'list', postId] as const,
};
