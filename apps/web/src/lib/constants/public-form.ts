// 비로그인 공개 POST 보호 (docs/specs/00-conventions.md "공개 POST 보호"). 신청·신청용 업로드 발급·문의가 모두 web이라 여기에 둔다.

/** IP당 10분 5회. 초과 시 429 RATE_LIMITED */
export const PUBLIC_FORM_RATE_LIMIT = { windowMs: 600_000, max: 5 } as const;
