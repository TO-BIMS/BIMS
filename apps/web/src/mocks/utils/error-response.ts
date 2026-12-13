import { HttpResponse } from 'msw';

/** 00번 에러 응답 { error: { code, message, fields? } } */
export const errorResponse = (
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string>,
) => HttpResponse.json({ error: { code, message, ...(fields && { fields }) } }, { status });
