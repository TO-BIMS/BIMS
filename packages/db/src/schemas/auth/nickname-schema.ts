import { z } from 'zod';

import { NICKNAME_MAX, NICKNAME_MIN } from '../../constants/auth';

// 닉네임 (docs/specs/02-auth-accounts.md). 허용 문자: 한글·영문·숫자 (2026-12-11 확정)
export const nicknameSchema = z
  .string()
  .trim()
  .min(NICKNAME_MIN, `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`)
  .max(NICKNAME_MAX, `닉네임은 ${NICKNAME_MIN}~${NICKNAME_MAX}자로 입력해 주세요.`)
  .regex(/^[가-힣A-Za-z0-9]+$/, '닉네임은 한글, 영문, 숫자만 사용할 수 있습니다.');
