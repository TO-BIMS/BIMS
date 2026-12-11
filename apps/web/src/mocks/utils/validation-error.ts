import type { z } from 'zod';

import { errorResponse } from './error-response';

/** Zod 검사 실패 → 400 VALIDATION_ERROR + 필드별 첫 메시지 (00번 공통 에러) */
export const validationError = (error: z.ZodError) => {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? '');
    if (field && !(field in fields)) fields[field] = issue.message;
  }
  return errorResponse(400, 'VALIDATION_ERROR', '입력값을 확인해 주세요.', fields);
};
