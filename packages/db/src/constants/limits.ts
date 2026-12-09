// 여러 앱이 함께 쓰는 상수 (00번 "공용 상수").
// MEMBER_SESSION_DAYS는 packages/auth, ADMIN_SESSION_HOURS는 admin에 둔다(인증 인스턴스 설정값).
// EMAIL_DAILY_LIMIT은 TBD라 아직 두지 않는다.

export const INVITE_CODE_EXPIRE_DAYS = 30;
export const PORTFOLIO_MAX_BYTES = 10 * 1024 * 1024;
export const PORTFOLIO_MIME = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
] as const;
export const ESSAY_MAX_LENGTH = 1000;
/** [제안] 관리자 출결 화면 자동 갱신 간격 (QR 자체는 시간 제한 없음) */
export const ATTENDANCE_REFETCH_MS = 5000;
export const BANNER_MAX = 8;
export const ADMIN_LOGIN_MAX_FAILS = 3;
export const ADMIN_LOGIN_BLOCK_MIN = 15;
