import { z } from 'zod';

/** 쿼리 검색어. 00번 "빈 문자열 검색어(`q=''`)는 없는 것으로 본다" */
export const optionalQueryText = z.preprocess((value) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}, z.string().optional());
