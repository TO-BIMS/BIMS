import { z } from 'zod';

// 실패 응답 `{ error: { code, message, fields? } }` (00번 "API 응답 형식").
// SPEC: 00 표의 "429 RATE_LIMITED (retryAfterSec 포함 가능)"을 error 안의 선택 필드로 정했다.
export const errorResponseSchema = z.object({
  error: z.object({
    /** 영문 대문자 스네이크 (예: VALIDATION_ERROR) */
    code: z.string().regex(/^[A-Z][A-Z0-9_]*$/),
    /** 사용자에게 보이는 한국어 메시지 */
    message: z.string(),
    /** 400 VALIDATION_ERROR의 필드별 메시지 */
    fields: z.record(z.string(), z.string()).optional(),
    /** 429 RATE_LIMITED에서 다시 시도할 수 있을 때까지 남은 초 */
    retryAfterSec: z.int().min(0).optional(),
  }),
});

export type ErrorResponse = z.infer<typeof errorResponseSchema>;
