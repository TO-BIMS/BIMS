// 게시판 규칙 (docs/specs/10-community-mypage.md "게시판 규칙", 확정 2026-12-10)
// web만 쓰는 값이라 00번 배치 규칙에 따라 여기에 둔다(공용 상수 아님).

export const BOARD_IMAGE_MAX = 5;
export const MEMBER_IMAGE_MAX_MB = 5;
export const MEMBER_IMAGE_MAX_BYTES = MEMBER_IMAGE_MAX_MB * 1024 * 1024;
export const BOARD_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const BOARD_IMAGE_ACCEPT = '.jpg,.jpeg,.png,.webp,.gif';

export const POST_TITLE_MAX = 100;
export const POST_CONTENT_TEXT_MAX = 10_000;
export const COMMENT_CONTENT_MAX = 500;
export const POSTS_PER_PAGE = 10;

// 작성자 태그. 모든 작성자는 태그가 최소 1개다 (기수 → 없으면 '회원'. 탈퇴·정지는 기수를 숨기고 '탈퇴'·'정지'만)
export const AUTHOR_TAG_MEMBER = '회원';
export const AUTHOR_TAG_BANNED = '정지';
export const AUTHOR_TAG_WITHDRAWN = '탈퇴';

export const BOARD_IMAGE_COUNT_MESSAGE = `이미지는 ${BOARD_IMAGE_MAX}장까지 첨부할 수 있습니다`;
export const BOARD_IMAGE_SIZE_MESSAGE = `${MEMBER_IMAGE_MAX_MB}MB 이하 이미지만 올릴 수 있습니다`;
export const BOARD_IMAGE_TYPE_MESSAGE = 'jpg, png, webp, gif 이미지만 올릴 수 있습니다';
export const BOARD_IMAGE_EXTERNAL_MESSAGE =
  '다른 사이트의 이미지는 붙여넣을 수 없습니다. 이미지 버튼으로 올려 주세요';

// SPEC: 10 MockAPI 단계 전용. R2 업로드(12번)가 없어 이미지를 압축 data URL로 본문에 넣는다.
// MockAPI는 요청 본문이 약 90KB를 넘으면 413을 주므로 5장이 들어가도록 장당 글자 수를 제한한다.
// R2로 바꾸면 이 값과 compressImage는 지운다.
export const MOCK_IMAGE_MAX_CHARS = 14_000;
