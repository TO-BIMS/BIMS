// SPEC: 00 PM 결정(2026-12-13) zod 없이 issues 배열을 받아 @repo/api와 web MSW가 함께 쓴다

type ValidationIssue = { path: readonly PropertyKey[]; message: string };

/**
 * Zod 검사 실패의 issues → 400 VALIDATION_ERROR의 `fields` (00번 "공통 에러 코드").
 * 최상위 필드 이름마다 첫 메시지 하나. 부를 때: zodErrorToFields(result.error.issues)
 */
export const zodErrorToFields = (issues: readonly ValidationIssue[]): Record<string, string> => {
  const fields: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? '');
    if (field && !(field in fields)) {
      fields[field] = issue.message;
    }
  }
  return fields;
};
