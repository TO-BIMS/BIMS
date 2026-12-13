// 관리자 세션 길이 (docs/specs/02-auth-accounts.md). 지나면 다시 로그인한다.
export const ADMIN_SESSION_HOURS = 12;

// 관리자 비밀번호 규칙 (docs/specs/02-auth-accounts.md, MUST)
export const ADMIN_PASSWORD_MIN = 10;
export const ADMIN_PASSWORD_HINT = '10자 이상, 대문자·숫자·특수문자를 각각 1개 이상 포함해 주세요.';
