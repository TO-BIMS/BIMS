/** 성공 응답 `{ data }` (00번). 생성(POST로 새 문서)은 201, 그 밖은 200 */
export const respondData = <T>(data: T, status: 200 | 201 = 200): Response =>
  Response.json({ data }, { status });
