import { z } from 'zod';

/** 00번 `agree`: 필수 동의 체크. true만 허용 (요청 필드 이름은 16번) */
export const agree = z.literal(true);
