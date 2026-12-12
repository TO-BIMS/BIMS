import { HONEYPOT_FIELD } from '@/lib/constants';

/**
 * 봇 방지 숨김 필드(honeypot)가 채워졌는지 (00번 "공개 POST 보호", 순수 함수).
 * 검사 전 본문을 받는다: 다른 필드가 틀려도 봇에게는 400 대신 성공처럼 응답하기 위해서다.
 */
export const isHoneypotFilled = (rawBody: unknown): boolean => {
  if (typeof rawBody !== 'object' || rawBody === null) {
    return false;
  }
  const value = (rawBody as Record<string, unknown>)[HONEYPOT_FIELD];
  if (typeof value === 'string') {
    return value.trim() !== '';
  }
  return value !== undefined && value !== null;
};
