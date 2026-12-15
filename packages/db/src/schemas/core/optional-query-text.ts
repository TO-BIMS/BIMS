import { z } from 'zod';

/** 쿼리 검색어. 00번 "검색어 q": trim 후 1~50자(넘으면 400), 빈 문자열은 없는 것으로 본다 */
// SPEC: 00 PM 결정(2026-12-14) 50자 상한을 공용 스키마에 둔다(admin·web 목록 모두 51자 이상 400)
export const optionalQueryText = z.preprocess((value) => {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}, z.string().max(50).optional());
