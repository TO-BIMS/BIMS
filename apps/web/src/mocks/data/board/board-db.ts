import { createMockComments, type MockCommentRecord } from './comments';
import { createMockPosts, type MockPostRecord } from './posts';

/** 메모리 게시판 데이터. 핸들러가 직접 바꾼다(새로고침하면 처음 상태) */
export const boardDb: { posts: MockPostRecord[]; comments: MockCommentRecord[] } = {
  posts: createMockPosts(),
  comments: createMockComments(),
};

/** 테스트용: 처음 상태로 되돌린다 */
export const resetBoardDb = () => {
  boardDb.posts = createMockPosts();
  boardDb.comments = createMockComments();
};
