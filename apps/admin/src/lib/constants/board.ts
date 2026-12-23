/** 게시판 관리 탭 이름 (10번, ADM-16). 키는 주소의 ?tab= 값이다 */
export const BOARD_TAB_LABELS = {
  posts: '게시글',
  comments: '댓글',
  reports: '신고',
} as const;

/** 글·댓글 공개 상태 이름 (10번, ADM-16) */
export const BOARD_VISIBILITY_LABELS = { VISIBLE: '게시', HIDDEN: '숨김' } as const;
