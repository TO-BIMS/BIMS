// 회원 Better Auth 인스턴스의 세션 설정 (docs/specs/02-auth-accounts.md).
export const MEMBER_SESSION_DAYS = 7;

const DAY_SECONDS = 60 * 60 * 24;

/** 세션 만료: 7일 */
export const MEMBER_SESSION_EXPIRES_IN = MEMBER_SESSION_DAYS * DAY_SECONDS;
/** 하루가 지난 세션은 요청이 오면 만료를 다시 7일로 늘린다(활동 시 연장). */
export const MEMBER_SESSION_UPDATE_AGE = DAY_SECONDS;

export const MEMBER_PASSWORD_MIN = 8;
