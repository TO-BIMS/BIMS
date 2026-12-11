import { z } from 'zod';

/** 00번 `phoneInput`: 한국 휴대폰 번호. 하이픈을 지운 숫자만 결과로 낸다 */
export const phoneInput = z
  .string()
  .trim()
  .regex(/^01[016789]-?\d{3,4}-?\d{4}$/, '휴대폰 번호 형식이 올바르지 않습니다.')
  .transform((value) => value.replaceAll('-', ''));
