import type { z } from 'zod';

/**
 * Zod 검사 실패 → 400 VALIDATION_ERROR의 `fields` (00번 "공통 에러 코드").
 * 최상위 필드 이름마다 첫 메시지 하나. web MSW `mocks/utils/validation-error.ts`와 같은 규칙.
 */
export const zodErrorToFields = (error: z.ZodError): Record<string, string> => {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? '');
    if (field && !(field in fields)) {
      fields[field] = issue.message;
    }
  }
  return fields;
};
