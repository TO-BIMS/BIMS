import {
  MEMBER_IMAGE_EXTENSIONS_BY_MIME,
  MEMBER_IMAGE_SIZE_MESSAGE,
  MEMBER_IMAGE_TYPE_MESSAGE,
} from '@repo/db/constants';

// 게시판 규칙 (docs/specs/10-community-mypage.md "게시판 규칙", 확정 2026-12-10)
// 회원 이미지 형식·크기는 서버와 같은 공용 상수(@repo/db/constants)에서 가져온다(12번).
export { MEMBER_IMAGE_MAX_BYTES, MEMBER_IMAGE_MAX_MB } from '@repo/db/constants';

export const BOARD_IMAGE_MAX = 5;
export const BOARD_IMAGE_TYPES: string[] = Object.keys(MEMBER_IMAGE_EXTENSIONS_BY_MIME);
/** 파일 선택 창 accept 값 (예: '.jpg,.jpeg,.png,.webp,.gif') */
export const BOARD_IMAGE_ACCEPT = Object.values(MEMBER_IMAGE_EXTENSIONS_BY_MIME)
  .flat()
  .map((extension) => `.${extension}`)
  .join(',');

export const POST_TITLE_MAX = 100;
export const POST_CONTENT_TEXT_MAX = 10_000;
export const COMMENT_CONTENT_MAX = 500;
export const BOARD_REPORT_REASON_MAX = 300;
export const POSTS_PER_PAGE = 10;

export const BOARD_IMAGE_COUNT_MESSAGE = `이미지는 ${BOARD_IMAGE_MAX}장까지 첨부할 수 있습니다`;
export const BOARD_IMAGE_SIZE_MESSAGE = MEMBER_IMAGE_SIZE_MESSAGE;
export const BOARD_IMAGE_TYPE_MESSAGE = MEMBER_IMAGE_TYPE_MESSAGE;
export const BOARD_IMAGE_EXTERNAL_MESSAGE =
  '다른 사이트의 이미지는 붙여넣을 수 없습니다. 이미지 버튼으로 올려 주세요';
