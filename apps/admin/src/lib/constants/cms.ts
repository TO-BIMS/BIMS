// CMS 업로드 (docs/specs/09-cms.md, 12-files-r2.md). 관리자 화면에서만 올리므로 여기에 둔다.
import type { CmsPostStatus } from '@repo/db/constants';

/** 감사 로그 문구에 쓰는 글 유형 이름 (20번) */
export const CMS_POST_TYPE_LABELS = { NEWS: '뉴스', INTERVIEW: '인터뷰' } as const;
/** CMS 본문 이미지 장수 */
export const CMS_IMAGE_MAX = 5;
/** 관리자 업로드 용량 */
export const ADMIN_IMAGE_MAX_BYTES = 10 * 1024 * 1024;

export const ADMIN_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const ADMIN_IMAGE_TYPE_MESSAGE = 'jpg, png, webp 이미지만 올릴 수 있습니다';

export const ADMIN_IMAGE_SIZE_MESSAGE = '10MB 이하 이미지만 올릴 수 있습니다';

/** web 게시판·마이페이지와 같은 문구 */
export const ADMIN_IMAGE_UPLOAD_MESSAGE = '이미지를 올리지 못했습니다. 다시 시도해 주세요.';

/** web 게시판과 같은 문구 */
export const ADMIN_IMAGE_EXTERNAL_MESSAGE =
  '다른 사이트의 이미지는 붙여넣을 수 없습니다. 이미지 버튼으로 올려 주세요';

/** 편집 화면이 미리보기 탭으로 글을 넘길 때 쓰는 sessionStorage 키 (09번 "미리보기") */
export const CMS_PREVIEW_STORAGE_KEY = 'cms-post-preview';

/** 글 상태 이름 (09번, ADM-14) */
export const CMS_POST_STATUS_LABELS: Record<CmsPostStatus, string> = {
  DRAFT: '임시저장',
  PUBLISHED: '게시',
  HIDDEN: '비공개',
};
