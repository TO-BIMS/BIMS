import { z } from 'zod';

/** 00번 `emailInput`: trim, 소문자로 변환, 이메일 형식, 254자 이하 */
export const emailInput = z.string().trim().toLowerCase().max(254).pipe(z.email());
