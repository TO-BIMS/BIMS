import { z } from 'zod';

/** 00번 `agree`: 필수 동의 체크. true만 허용 (요청 필드 이름은 16번) */
// SPEC: 00·16 실패 문구는 모든 동의 필드 공통 "필수 약관에 동의해 주세요." (PM 2026-12-14)
export const agree = z.literal(true, { error: '필수 약관에 동의해 주세요.' });
