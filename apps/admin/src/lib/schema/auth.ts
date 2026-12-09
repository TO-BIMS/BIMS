import { z } from 'zod';

// 관리자 비밀번호 규칙 (docs/specs/02-auth-accounts.md, MUST). 생성·변경 화면과 서버가 같은 스키마를 쓴다.

export const ADMIN_PASSWORD_MIN = 10;

export const ADMIN_PASSWORD_HINT = '10자 이상, 대문자·숫자·특수문자를 각각 1개 이상 포함해 주세요.';

export const adminPasswordSchema = z
  .string()
  .min(ADMIN_PASSWORD_MIN, ADMIN_PASSWORD_HINT)
  .regex(/[A-Z]/, ADMIN_PASSWORD_HINT)
  .regex(/\d/, ADMIN_PASSWORD_HINT)
  .regex(/[^A-Za-z0-9]/, ADMIN_PASSWORD_HINT);
