// 여러 앱이 함께 쓰는 상수 (00번 "공용 상수").
// MEMBER_SESSION_DAYS는 packages/auth, ADMIN_SESSION_HOURS는 admin에 둔다(인증 인스턴스 설정값).
// 한 앱만 쓰는 상수는 그 앱의 src/lib/constants/에 둔다(예: HOME_NEWS_COUNT는 web, 출석률 환산 기준은 admin).

export const INVITE_CODE_EXPIRE_DAYS = 30;
export const PORTFOLIO_MAX_BYTES = 10 * 1024 * 1024;
export const PORTFOLIO_MIME = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;
export const ESSAY_MAX_LENGTH = 1000;
/** 관리자 출결 화면 자동 갱신 간격 (QR 자체는 시간 제한 없음) */
export const ATTENDANCE_REFETCH_MS = 5000;
/** 위험 신호 기준의 기본값. 실제 값은 operation_settings에서 읽는다 (20번) */
export const DEFAULT_OPERATION_SETTINGS = {
  attendanceRateMin: 80,
  consecutiveAbsenceAlert: 3,
  lateCountAlert: 4,
} as const;
export const BANNER_MAX = 8;
export const ADMIN_LOGIN_MAX_FAILS = 3;
export const ADMIN_LOGIN_BLOCK_MIN = 15;
/** 일일 이메일 발송 상한, KST 하루 기준 (Resend 무료 100통보다 낮게, 13번) */
export const EMAIL_DAILY_LIMIT = 90;
/** 인증번호는 오늘 보낸 메일이 이 수 미만일 때만 보낸다. 합격 메일 같은 다른 메일의 몫을 남긴다 (13번) */
export const EMAIL_CODE_DAILY_LIMIT = 70;
/** 수강신청·문의 이름 길이 */
export const NAME_MIN_LENGTH = 2;
export const NAME_MAX_LENGTH = 20;
export const INQUIRY_CONTENT_MAX_LENGTH = 2000;
/** 배너 대체 텍스트 최대 길이 (09번, 1~100자) */
export const BANNER_ALT_MAX_LENGTH = 100;
/** 배너 문구 최대 길이: 소제목·제목·설명 (09번) */
export const BANNER_SUBTITLE_MAX_LENGTH = 50;
export const BANNER_TITLE_MAX_LENGTH = 60;
export const BANNER_DESCRIPTION_MAX_LENGTH = 150;
/** 관리자 이미지 FHD 상한: 긴 변 1920, 짧은 변 1080 (12번). 판정은 @repo/utils `isWithinDimensions` */
export const ADMIN_IMAGE_MAX_DIMENSIONS = { width: 1920, height: 1080 } as const;
/** 400 IMAGE_TOO_LARGE 문구. 서버(@repo/storage)와 브라우저 사전 검사가 같이 쓴다 (00·12번) */
export const IMAGE_TOO_LARGE_MESSAGE =
  '긴 변 1920px, 짧은 변 1080px 이하 이미지만 올릴 수 있습니다';
/** 강사 이미지 비율: 강사 1명은 single, 2명 이상은 multiple (04·12번). 판정은 @repo/utils `isWithinRatio` */
export const INSTRUCTOR_IMAGE_RATIOS = {
  single: { width: 16, height: 9 },
  multiple: { width: 3, height: 4 },
} as const;
/** 픽셀 반올림을 생각한 비율 허용 오차 (12번) */
export const IMAGE_RATIO_TOLERANCE_PERCENT = 1;
/** 400 IMAGE_RATIO_MISMATCH 문구. 서버와 브라우저 사전 검사가 같이 쓴다 (12번) */
export const IMAGE_RATIO_MISMATCH_MESSAGE =
  '강사가 1명이면 16:9, 2명 이상이면 3:4 비율 이미지만 올릴 수 있습니다';

// SPEC: 12 PM 결정(2026-12-13) 회원 이미지(BOARD·PROFILE) 규칙은 web·MSW·storage 공용
export const MEMBER_IMAGE_MAX_MB = 5;
export const MEMBER_IMAGE_MAX_BYTES = MEMBER_IMAGE_MAX_MB * 1024 * 1024;
/** 허용 MIME → 허용 확장자(첫 값이 서버가 만드는 키의 확장자) */
export const MEMBER_IMAGE_EXTENSIONS_BY_MIME = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'image/gif': ['gif'],
} as const;
export const MEMBER_IMAGE_TYPE_MESSAGE = 'jpg, png, webp, gif 이미지만 올릴 수 있습니다';
export const MEMBER_IMAGE_SIZE_MESSAGE = `${MEMBER_IMAGE_MAX_MB}MB 이하 이미지만 올릴 수 있습니다`;
/** 뉴스 "NEW" 뱃지: publishedAt부터 이 일수가 지나기 전 (09번, 2026-12-22 PM 결정) */
export const NEWS_NEW_BADGE_DAYS = 30;
