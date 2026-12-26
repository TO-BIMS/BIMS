/** 게시판 관리 탭 이름 (10번, ADM-16). 키는 주소의 ?tab= 값이다 */
export const BOARD_TAB_LABELS = {
  posts: '게시글',
  comments: '댓글',
  reports: '신고',
} as const;

/** 글·댓글 공개 상태 이름 (10번, ADM-16) */
export const BOARD_VISIBILITY_LABELS = { VISIBLE: '게시', HIDDEN: '숨김' } as const;

/** 신고 처리 상태 이름 (10번, ADM-16) */
export const BOARD_REPORT_STATUS_LABELS = {
  PENDING: '대기',
  APPROVED: '승인',
  REJECTED: '반려',
} as const;

/** 신고 대상 이름 (10번, ADM-16) */
export const BOARD_REPORT_TARGET_LABELS = { POST: '글', COMMENT: '댓글' } as const;

/** 탈퇴한 작성자·신고자의 이름 대신 보여 준다 (10번) */
export const WITHDRAWN_MEMBER_LABEL = '탈퇴한 사용자';
