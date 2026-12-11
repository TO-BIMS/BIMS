// MockAPI 단계 전용 게시판 타입·변환. 실서버(10번 route)로 바꿀 때 이 폴더를 통째로 지운다.
export { compareByCreatedAt } from './compare-by-created-at';
export { deletePostComments } from './delete-post-comments';
export { getCommentCounts } from './get-comment-counts';
export { getMockViewerId } from './get-mock-viewer-id';
export { isMockAuthorMine } from './is-mock-author-mine';
export type { MockAuthorFields, MockComment, MockPost } from './mock-types';
export { COMMENTS_RESOURCE, POSTS_RESOURCE } from './resources';
export { syncCommentCount } from './sync-comment-count';
export { toAuthor } from './to-author';
export { toBoardComment } from './to-board-comment';
export { toContentHtml } from './to-content-html';
export { toIsoDate } from './to-iso-date';
export { toMockAuthorFields } from './to-mock-author-fields';
export { toPostDetail } from './to-post-detail';
export { toPostListItem } from './to-post-list-item';
