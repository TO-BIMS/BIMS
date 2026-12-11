// 회원 인증 규칙 (docs/specs/02-auth-accounts.md). 회원가입 폼과 Route Handler가 같은 값을 쓴다.

export const MEMBER_PASSWORD_MIN = 8;
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 12;

export const MEMBER_PASSWORD_HINT = '8자 이상, 영문과 숫자를 모두 포함해 주세요.';
export const NICKNAME_TAKEN_MESSAGE = '이미 사용 중인 닉네임입니다.';
