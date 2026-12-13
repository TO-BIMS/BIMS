import { z } from 'zod';

import { MEMBER_PASSWORD_HINT, MEMBER_PASSWORD_MIN } from '../../constants/auth';

// 회원 비밀번호 (docs/specs/02-auth-accounts.md). 회원가입 폼과 Route Handler가 같은 스키마를 쓴다.
export const memberPasswordSchema = z
  .string()
  .min(MEMBER_PASSWORD_MIN, MEMBER_PASSWORD_HINT)
  .regex(/[A-Za-z]/, MEMBER_PASSWORD_HINT)
  .regex(/\d/, MEMBER_PASSWORD_HINT);
