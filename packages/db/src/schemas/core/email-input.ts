import { z } from 'zod';

const EMAIL_INVALID_MESSAGE = '올바른 이메일 주소를 입력해 주세요.';

/** 00번 `emailInput`: trim, 소문자로 변환, 이메일 형식, 254자 이하. 실패 문구 2026-12-14 */
export const emailInput = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, '이메일을 입력해 주세요.')
  .max(254, EMAIL_INVALID_MESSAGE)
  .pipe(z.email(EMAIL_INVALID_MESSAGE));
