import { z } from 'zod';

// 회원 인증 규칙 (docs/specs/02-auth-accounts.md). 회원가입 폼과 Route Handler가 같은 스키마를 쓴다.

export const MEMBER_PASSWORD_MIN = 8;
export const NICKNAME_MIN = 2;
export const NICKNAME_MAX = 12;

export const MEMBER_PASSWORD_HINT = '8자 이상, 영문과 숫자를 모두 포함해 주세요.';
export const NICKNAME_TAKEN_MESSAGE = '이미 사용 중인 닉네임입니다.';

export const memberPasswordSchema = z
  .string()
  .min(MEMBER_PASSWORD_MIN, MEMBER_PASSWORD_HINT)
  .regex(/[A-Za-z]/, MEMBER_PASSWORD_HINT)
  .regex(/\d/, MEMBER_PASSWORD_HINT);

// 허용 문자(한글·영문·숫자)는 명세에서 [제안] 상태다. 바뀌면 이 정규식만 고친다.
export const nicknameSchema = z
  .string()
  .trim()
  .min(NICKNAME_MIN, `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`)
  .max(NICKNAME_MAX, `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`)
  .regex(/^[가-힣A-Za-z0-9]+$/, '닉네임은 한글, 영문, 숫자만 사용할 수 있습니다.');
