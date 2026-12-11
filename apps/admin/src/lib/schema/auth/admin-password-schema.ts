import { z } from 'zod';

import { ADMIN_PASSWORD_HINT, ADMIN_PASSWORD_MIN } from '@/lib/constants';

// 관리자 비밀번호 (docs/specs/02-auth-accounts.md, MUST). 생성·변경 화면과 서버가 같은 스키마를 쓴다.
export const adminPasswordSchema = z
  .string()
  .min(ADMIN_PASSWORD_MIN, ADMIN_PASSWORD_HINT)
  .regex(/[A-Z]/, ADMIN_PASSWORD_HINT)
  .regex(/\d/, ADMIN_PASSWORD_HINT)
  .regex(/[^A-Za-z0-9]/, ADMIN_PASSWORD_HINT);
